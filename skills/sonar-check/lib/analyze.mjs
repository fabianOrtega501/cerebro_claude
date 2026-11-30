#!/usr/bin/env node
/**
 * Analiza archivos con SonarQube sin abrir VS Code: arranca el servidor de lenguaje de la extensión SonarQube for IDE
 * con su JRE y sus analizadores, le pasa los archivos y recoge las alertas.
 *
 * Reglas: las del perfil de calidad del proyecto en el servidor (con sus parámetros) más las de «Sonar way» de la
 * extensión. Cada alerta dice su origen: `server` si la regla está en el perfil del servidor (la cobra el pipeline) o
 * `sonar-way` si solo la trae la extensión. Si el proyecto aún no existe en el servidor se usan los perfiles por
 * defecto, que son los que recibirá en su primer análisis. Las reglas del servidor se guardan un día en caché.
 *
 * Solo Linux con `bwrap`: el servidor de lenguaje corre sin red, con el disco en solo lectura salvo su carpeta de
 * trabajo temporal, y con un proxy en un puerto local cerrado como segunda capa. En Windows se usan los diagnósticos
 * del editor. No usa `~/.sonarlint` ni la configuración de VS Code, y no recibe el token: las consultas al servidor
 * las hace `server.mjs`, solo GET.
 *
 * Uso: node analyze.mjs [--no-server] <archivo> [<archivo>…]   (`--no-server`: solo «Sonar way»)
 * Imprime JSON con `alerts` (file, line desde 1, column, rule, message, origin), `profiles` por repo y `notAnalyzed`.
 * Sale con 0 si analizó todo, 1 si algún archivo quedó sin analizar y 2 por uso o entorno.
 */

import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { extensionDir } from "./rules.mjs";
import { defaultProfiles, profileRules, projectKey, projectProfiles } from "./server.mjs";

/** Carpeta de la caché de reglas y del trabajo temporal del servidor de lenguaje. */
const CACHE = join(homedir(), ".claude", "cache", "sonar-check");

/** Vigencia de las reglas guardadas del servidor. */
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/** Espera máxima del análisis completo. */
const TOTAL_WAIT_MS = 240000;

/** Silencio del servidor de lenguaje que da el análisis por terminado. */
const FINAL_SILENCE_MS = 2000;

/** Analizadores de la extensión que se cargan. */
const ANALYZERS = ["sonarjs", "sonarphp", "sonarhtml", "sonarpython", "sonartext"];

/** Lenguaje del editor por extensión de archivo. */
const LANGUAGES = {
	".php": "php",
	".js": "javascript",
	".cjs": "javascript",
	".mjs": "javascript",
	".jsx": "javascriptreact",
	".ts": "typescript",
	".tsx": "typescriptreact",
	".vue": "vue",
	".css": "css",
	".scss": "scss",
	".less": "less",
	".html": "html",
	".py": "python",
};

/** Lenguajes del servidor cuyas reglas entiende la extensión. */
const SERVER_LANGUAGES = new Set(["php", "js", "ts", "css", "web", "py", "secrets", "text"]);

/**
 * Proxy en un puerto local cerrado: toda petición HTTP del servidor de lenguaje (las descargas de los analizadores de
 * C, C++ y C#, que tiene fijos como lenguajes) termina en «conexión rechazada» sin salir del equipo. Segunda capa
 * dentro de `bwrap`.
 */
const CLOSED_PROXY = ["http", "https"].flatMap((protocol) => [`-D${protocol}.proxyHost=127.0.0.1`, `-D${protocol}.proxyPort=9`]);

/**
 * Ruta del ejecutable java del JRE que trae la extensión.
 * @param {string} extension - Carpeta de la extensión.
 * @returns {string}
 */
function extensionJava(extension) {
	const dir = join(extension, "jre");
	const java = existsSync(dir) ? readdirSync(dir).map((name) => join(dir, name, "bin", "java")).find((path) => existsSync(path)) : null;
	if (!java) throw new Error("La extensión no trae JRE.");

	return java;
}

/**
 * Raíz del repo git de un archivo, o su carpeta si no está en un repo.
 * @param {string} file - Ruta absoluta.
 * @returns {string}
 */
function repoRoot(file) {
	try {
		return execFileSync("git", ["-C", dirname(file), "rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	}
	catch {
		return dirname(file);
	}
}

/**
 * Reglas guardadas de un proyecto y si siguen vigentes, o null si no hay.
 * @param {string} project - Clave del proyecto.
 * @returns {{rules: Record<string, Record<string, string>>, profiles: string[], byDefault: boolean, fresh: boolean}|null}
 */
function readCache(project) {
	const path = join(CACHE, "rules", `${project}.json`);
	if (!existsSync(path)) return null;
	try {
		return { ...JSON.parse(readFileSync(path, "utf8")), fresh: Date.now() - statSync(path).mtimeMs < CACHE_TTL_MS };
	}
	catch {
		return null;
	}
}

/**
 * Baja del servidor las reglas de los perfiles del proyecto (o de los perfiles por defecto si aún no existe) y las guarda.
 * @param {string} project - Clave del proyecto.
 * @returns {Promise<{rules: Record<string, Record<string, string>>, profiles: string[], byDefault: boolean}>}
 */
async function downloadRules(project) {
	let profiles;
	let byDefault = false;
	try {
		profiles = await projectProfiles(project);
	}
	catch (error) {
		if (error.status !== 404) throw error;
		byDefault = true;
		profiles = await defaultProfiles();
	}

	const used = profiles.filter((profile) => SERVER_LANGUAGES.has(profile.language));
	const rules = {};
	for (const profile of used) Object.assign(rules, await profileRules(profile.key));

	const data = { rules, profiles: used.map((profile) => `${profile.language}: ${profile.name}`), byDefault };
	mkdirSync(join(CACHE, "rules"), { recursive: true, mode: 0o700 });
	writeFileSync(join(CACHE, "rules", `${project}.json`), JSON.stringify(data), { mode: 0o600 });

	return data;
}

/**
 * Reglas del servidor para un repo: de la caché vigente, si no del servidor, y si el servidor no responde de la caché vencida.
 * @param {string} repo - Raíz del repo.
 * @param {boolean} noServer - Si no se consulta el servidor.
 * @returns {Promise<{project: string|null, source: string, profiles: string[], rules: Record<string, Record<string, string>>, notice?: string}>}
 */
export async function repoRules(repo, noServer) {
	const project = projectKey(repo);
	if (!project) return { project, source: "sin proyecto en SonarQube", profiles: [], rules: {} };
	if (noServer) return { project, source: "sin consultar el servidor", profiles: [], rules: {} };

	const cache = readCache(project);
	if (cache?.fresh) return { project, source: cache.byDefault ? "caché (perfiles por defecto)" : "caché", profiles: cache.profiles, rules: cache.rules };

	try {
		const data = await downloadRules(project);

		return { project, source: data.byDefault ? "servidor (el proyecto no existe; perfiles por defecto)" : "servidor", profiles: data.profiles, rules: data.rules };
	}
	catch (error) {
		const reason = error.cause?.code ?? error.message;
		if (cache) return { project, source: "caché vencida", profiles: cache.profiles, rules: cache.rules, notice: `Servidor sin respuesta (${reason}).` };

		return { project, source: "solo Sonar way", profiles: [], rules: {}, notice: `No se consultó el servidor (${reason}) y no hay caché.` };
	}
}

/**
 * Cliente JSON-RPC mínimo sobre la entrada y salida estándar del servidor de lenguaje.
 * @param {import("node:child_process").ChildProcess} child - Servidor de lenguaje.
 * @param {{request: (message: object) => any, notification: (message: object) => void}} handlers - Respuesta a cada solicitud y manejo de cada aviso del servidor.
 * @returns {{request: (method: string, params: object) => Promise<any>, notify: (method: string, params: object) => void}}
 */
function jsonRpcClient(child, handlers) {
	let pending = Buffer.alloc(0);
	let nextId = 0;
	const waiting = new Map();
	const send = (message) => {
		const text = JSON.stringify({ jsonrpc: "2.0", ...message });
		child.stdin.write(`Content-Length: ${Buffer.byteLength(text)}\r\n\r\n${text}`);
	};

	child.stdout.on("data", (chunk) => {
		pending = Buffer.concat([pending, chunk]);
		for (;;) {
			const headerEnd = pending.indexOf("\r\n\r\n");
			if (headerEnd < 0) return;
			const length = Number(/Content-Length: (\d+)/i.exec(pending.subarray(0, headerEnd).toString())?.[1] ?? 0);
			if (pending.length < headerEnd + 4 + length) return;
			const message = JSON.parse(pending.subarray(headerEnd + 4, headerEnd + 4 + length).toString());
			pending = pending.subarray(headerEnd + 4 + length);

			if (message.method && message.id !== undefined) send({ id: message.id, result: handlers.request(message) ?? null });
			else if (message.method) handlers.notification(message);
			else waiting.get(message.id)?.(message);
		}
	});

	return {
		request: (method, params) => new Promise((done) => {
			nextId++;
			waiting.set(nextId, done);
			send({ id: nextId, method, params });
		}),
		notify: (method, params) => send({ method, params }),
	};
}

/**
 * Argumentos de `bwrap` para el servidor de lenguaje: sin red, disco en solo lectura salvo la carpeta de trabajo.
 * @param {string} extension - Carpeta de la extensión.
 * @param {string} work - Carpeta de trabajo temporal.
 * @returns {string[]}
 */
export function sandboxArgs(extension, work) {
	return [
		"--ro-bind", "/", "/",
		"--dev", "/dev",
		"--proc", "/proc",
		"--bind", work, work,
		"--unshare-net",
		"--die-with-parent",
		extensionJava(extension),
		"-Xmx1g",
		"-Dsonarlint.telemetry.disabled=true",
		"-Djava.net.useSystemProxies=false",
		...CLOSED_PROXY,
		`-Duser.home=${work}`,
		`-Djava.io.tmpdir=${join(work, "tmp")}`,
		"-jar", join(extension, "server", "sonarlint-ls.jar"),
		"-stdio",
		"-analyzers", ...ANALYZERS.map((name) => join(extension, "analyzers", `${name}.jar`)),
	];
}

/**
 * Mensaje `initialize` para el servidor de lenguaje.
 * @param {string} extension - Carpeta de la extensión.
 * @param {string} work - Carpeta de trabajo temporal.
 * @param {{repos: string[], rules: object}} options - Raíces de los repos y configuración de reglas.
 * @returns {object}
 */
function initializeParams(extension, work, { repos, rules }) {
	const folders = repos.map((repo) => ({ uri: pathToFileURL(repo).href, name: basename(repo) }));

	return {
		processId: process.pid,
		rootUri: folders[0].uri,
		workspaceFolders: folders,
		capabilities: { workspace: { configuration: true }, window: { workDoneProgress: true } },
		initializationOptions: {
			productKey: "vscode",
			productName: "SonarLint VSCode",
			productVersion: /-(\d+\.\d+\.\d+)/.exec(extension)?.[1] ?? "0.0.0",
			telemetryStorage: join(work, "telemetry"),
			workspaceName: "sonar-check",
			platform: process.platform,
			architecture: process.arch,
			clientNodePath: process.execPath,
			eslintBridgeServerPath: join(extension, "eslint-bridge"),
			connections: { sonarqube: [], sonarcloud: [] },
			rules,
			focusOnNewCode: false,
			automaticAnalysis: true,
			enableNotebooks: false,
		},
	};
}

/**
 * Corre el análisis de los archivos con las reglas dadas.
 * @param {string[]} files - Rutas absolutas.
 * @param {string[]} repos - Raíces de los repos (carpetas del espacio de trabajo).
 * @param {Record<string, {level: string, parameters?: Record<string, string>}>} rules - Configuración de reglas.
 * @returns {Promise<Map<string, object[]>>} Diagnósticos por ruta de archivo.
 */
async function runAnalysis(files, repos, rules) {
	const extension = extensionDir();
	mkdirSync(CACHE, { recursive: true, mode: 0o700 });
	const work = mkdtempSync(join(CACHE, "ls-"));
	mkdirSync(join(work, "tmp"));
	const child = spawn("bwrap", sandboxArgs(extension, work), {
		env: { PATH: process.env.PATH, HOME: work, TMPDIR: join(work, "tmp"), SONARLINT_USER_HOME: work, LANG: "C.UTF-8" },
		stdio: ["pipe", "pipe", "ignore"],
	});
	const diagnostics = new Map();
	const inProgress = new Set();
	let lastEvent = Date.now();
	const configuration = { rules, pathToNodeExecutable: process.execPath, output: { showVerboseLogs: false } };
	const answers = {
		"workspace/configuration": (params) => params.items.map((item) => (item.section === "sonarlint" ? configuration : null)),
		"sonarlint/isOpenInEditor": () => true,
		"sonarlint/shouldAnalyseFile": () => ({ shouldBeAnalysed: true }),
		"sonarlint/filterOutExcludedFiles": (params) => params,
		"sonarlint/isIgnoredByScm": () => false,
		"sonarlint/listFilesInFolder": () => ({ foundFiles: [] }),
		"sonarlint/canShowMissingRequirementsNotification": () => false,
	};
	const client = jsonRpcClient(child, {
		request: (message) => answers[message.method]?.(message.params),
		notification: (message) => {
			lastEvent = Date.now();
			const kind = message.params?.value?.kind;
			if (message.method === "textDocument/publishDiagnostics") diagnostics.set(fileURLToPath(message.params.uri), message.params.diagnostics);
			if (message.method === "$/progress" && kind === "begin") inProgress.add(message.params.token);
			if (message.method === "$/progress" && kind === "end") inProgress.delete(message.params.token);
		},
	});

	try {
		const start = await Promise.race([
			client.request("initialize", initializeParams(extension, work, { repos, rules })),
			new Promise((_, fail) => setTimeout(() => fail(new Error("El servidor de lenguaje no respondió al iniciar.")), 60000)),
		]);
		if (start.error) throw new Error(`El servidor de lenguaje no inició: ${start.error.message}`);

		client.notify("initialized", {});
		for (const file of files) {
			client.notify("textDocument/didOpen", { textDocument: { uri: pathToFileURL(file).href, languageId: LANGUAGES[extname(file)], version: 1, text: readFileSync(file, "utf8") } });
		}

		const deadline = Date.now() + TOTAL_WAIT_MS;
		while (Date.now() < deadline) {
			await new Promise((done) => setTimeout(done, 250));
			if (files.every((file) => diagnostics.has(file)) && !inProgress.size && Date.now() - lastEvent > FINAL_SILENCE_MS) break;
		}

		await Promise.race([client.request("shutdown", null), new Promise((done) => setTimeout(done, 5000))]);
		client.notify("exit", null);
	}
	finally {
		setTimeout(() => child.kill("SIGKILL"), 3000).unref();
		await new Promise((done) => (child.exitCode === null ? child.once("exit", done) : done()));
		rmSync(work, { recursive: true, force: true });
	}

	return diagnostics;
}

/**
 * Motivo por el que este equipo no puede aislar el análisis, o null si puede.
 * @returns {string|null}
 */
function sandboxProblem() {
	if (process.platform !== "linux") return "El análisis sin editor solo corre en Linux. Usa los diagnósticos del editor.";

	const probe = spawnSync("bwrap", ["--ro-bind", "/", "/", "--dev", "/dev", "--unshare-net", "true"], { stdio: "ignore" });
	if (probe.status !== 0) return "Falta bwrap (bubblewrap) o no puede aislar procesos: sin él no se analiza. Instálalo con «sudo apt install bubblewrap» o usa los diagnósticos del editor.";

	return null;
}

/**
 * Separa los archivos pedidos entre los que se analizan y los que no, con el motivo.
 * @param {string[]} requested - Rutas absolutas.
 * @returns {{files: string[], notAnalyzed: Array<{file: string, reason: string}>}}
 */
export function splitFiles(requested) {
	const files = [];
	const notAnalyzed = [];
	for (const file of requested) {
		if (!existsSync(file)) notAnalyzed.push({ file, reason: "no existe" });
		else if (!LANGUAGES[extname(file)] || file.endsWith(".d.ts")) notAnalyzed.push({ file, reason: "tipo de archivo que no analiza esta skill" });
		else files.push(file);
	}

	return { files, notAnalyzed };
}

/**
 * Punto de entrada: arma las reglas, analiza e imprime el resultado.
 * @param {string[]} args - Argumentos de la línea de comandos.
 * @returns {Promise<number>} Código de salida.
 */
async function main(args) {
	const noServer = args.includes("--no-server");
	const requested = args.filter((arg) => arg !== "--no-server").map((file) => resolve(file));
	if (!requested.length) {
		console.error("Uso: node analyze.mjs [--no-server] <archivo> [<archivo>…]");
		return 2;
	}
	const problem = sandboxProblem();
	if (problem) {
		console.error(problem);
		return 2;
	}

	const { files, notAnalyzed } = splitFiles(requested);
	const repoOf = new Map(files.map((file) => [file, repoRoot(file)]));
	const repos = [...new Set(repoOf.values())];
	const profiles = {};
	const serverRules = new Map();
	const configuration = {};
	for (const repo of repos) {
		const { rules, ...summary } = await repoRules(repo, noServer);
		profiles[repo] = { ...summary, rules: Object.keys(rules).length };
		serverRules.set(repo, new Set(Object.keys(rules)));
		for (const [rule, parameters] of Object.entries(rules)) configuration[rule] = Object.keys(parameters).length ? { level: "on", parameters } : { level: "on" };
	}

	const diagnostics = files.length ? await runAnalysis(files, repos, configuration) : new Map();
	const alerts = [];
	for (const file of files) {
		if (!diagnostics.has(file)) notAnalyzed.push({ file, reason: "el analizador no respondió a tiempo" });
		for (const diagnostic of diagnostics.get(file) ?? []) {
			const rule = String(diagnostic.code ?? "");
			const origin = serverRules.get(repoOf.get(file)).has(rule) ? "server" : "sonar-way";
			alerts.push({ file, line: diagnostic.range.start.line + 1, column: diagnostic.range.start.character + 1, rule, message: diagnostic.message, origin });
		}
	}

	console.log(JSON.stringify({ alerts, profiles, notAnalyzed }, null, 2));

	return notAnalyzed.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main(process.argv.slice(2))
		.then((code) => process.exit(code))
		.catch((error) => {
			console.error(`No se pudo analizar: ${error.message}`);
			process.exit(2);
		});
}
