# Retrospectiva Sprint 86 — Fabian

## AIO

### 11787 — Clientes Green · Pasó: desa y QA
- 🛠️ Problema abordado: En la homologación con ARQ se creaban clientes sin cuenta contrato o con cuentas repetidas, y el NIT único impedía varios productos por cliente.
- ❇️ Valor generado: La cuenta contrato es obligatoria y no se repite la combinación de NIT, cuenta y producto; un mismo NIT puede tener varios clientes.
- 📚 Decisión técnica relevante: La unicidad del NIT se cambió por un índice único sobre NIT, cuenta contrato y producto, validado también en el formulario.
- ✅ Aprendizaje clave: Al cambiar la llave única de una tabla hay que revisar todos los procesos que buscaban un registro por la llave anterior.
- 🚀 Mejora futura: Resolver los procesos que buscan «el» cliente de un NIT (portal de clientes, prospectos del AMI, integración externa), que hoy toman uno cualquiera.

### 11995 — Bitácoras de mantenimiento · Pasó: desa y QA
- 🛠️ Problema abordado: Crear una bitácora desde una orden de trabajo y crearla directamente usaban el mismo permiso, y no se podía restringir solo la segunda.
- ❇️ Valor generado: Con el permiso «Crear bitácora sin orden de trabajo» se controla quién crea bitácoras directas; desde la orden se sigue creando igual.
- 📚 Decisión técnica relevante: El backend valida el permiso nuevo con los roles de la empresa de la bitácora, y no lo pide cuando la bitácora viene de una orden.
- ✅ Aprendizaje clave: Un permiso se valida en el backend; ocultar el botón en pantalla mejora la experiencia, pero no protege el dato.
- 🚀 Mejora futura: No requiere.

### 11786 — Visitas al mismo cliente · Pasó: desa y QA
- 🛠️ Problema abordado: No se podían agendar dos visitas al mismo cliente en horarios cruzados, aunque fueran de distinto tipo y con distinto asesor.
- ❇️ Valor generado: Dos visitas al mismo cliente pueden cruzarse si son de distinto tipo; un asesor sigue sin poder tener dos visitas a la vez.
- 📚 Decisión técnica relevante: El cruce se decide por tipo de visita, como se acordó con el solicitante, y una sola consulta la comparten agendar y reprogramar.
- ✅ Aprendizaje clave: Cuando dos caminos aplican la misma regla, compartir la consulta evita que con el tiempo se comporten distinto.
- 🚀 Mejora futura: No requiere.

### 11857 — Costos editables y orden externa · Pasó: desa y QA
- 🛠️ Problema abordado: El costo real de un repuesto o del trabajo de un taller externo no coincidía con el del maestro, y el costo de la orden quedaba inexacto.
- ❇️ Valor generado: En una orden marcada como externa se digitan el valor del suministro y la mano de obra; las internas siguen tomando el maestro.
- 📚 Decisión técnica relevante: Una sola marca de orden externa decide si el costo se digita o se calcula, en vez de una bandera por técnico como planteaba la HU.
- ✅ Aprendizaje clave: Una regla de costos se valida en el backend; si solo la controla la pantalla, una llamada directa a la API se la salta.
- 🚀 Mejora futura: Guardar el valor unitario digitado, que hoy se recalcula como total entre cantidad al reabrir la orden.

### 11934 — Despachos del vehículo en Seguimiento GPS · Pasó: desa y QA
- 🛠️ Problema abordado: Para saber quién conducía un vehículo y en qué despacho estaba, el supervisor tenía que salir de Seguimiento GPS e ir a Despachos.
- ❇️ Valor generado: Desde el vehículo en Seguimiento GPS, el botón Despachos muestra las últimas 24 horas con ruta, tripulación, viajes y cumplimiento.
- 📚 Decisión técnica relevante: Un endpoint nuevo con permiso propio, que reutiliza los cálculos del dashboard de despachos para viajes, pesaje, kilómetros y cumplimiento.
- ✅ Aprendizaje clave: Reutilizar los cálculos de un dashboard existente garantiza que dos pantallas muestren el mismo número.
- 🚀 Mejora futura: No requiere.

### 11907 — Tripulación y suministros desde Ver ruta · Pasó: desa y QA
- 🛠️ Problema abordado: Quien tenía permiso sobre el personal o los suministros de una ruta solo podía gestionarlos desde Editar, que exige permiso sobre toda la ruta.
- ❇️ Valor generado: En Ver ruta, las pestañas Personal y Suministros muestran Agregar, Editar y Eliminar según el permiso de cada recurso.
- 📚 Decisión técnica relevante: Solo se ajustó el front para consultar el permiso de cada recurso, porque el backend ya lo validaba por su cuenta.
- ✅ Aprendizaje clave: Antes de agregar una validación conviene revisar si el backend ya la hace; aquí bastó quitar una condición del front.
- 🚀 Mejora futura: El detalle de ruta que se abre desde AVL también quedó editable; falta definir si ahí debe ser solo de lectura.

### 11927 — Despachos en Apoyos · Pasó: desa y QA
- 🛠️ Problema abordado: Al registrar un apoyo, el campo Despacho solo ofrecía pocas rutas del turno siguiente y no dejaba registrar apoyos del mismo turno.
- ❇️ Valor generado: El campo Despacho ofrece los despachos del día anterior al siguiente, de cualquier turno, sin los anulados ni el propio.
- 📚 Decisión técnica relevante: El selector recibe la fecha del despacho y busca del día anterior al siguiente, porque los turnos nocturnos cruzan la medianoche.
- ✅ Aprendizaje clave: Un filtro por fecha debe tener en cuenta los turnos que cruzan la medianoche, o deja por fuera los despachos nocturnos.
- 🚀 Mejora futura: No requiere.

### 11629 — Cierre de notificaciones de procesos · No pasó: rama local
- 🛠️ Problema abordado: Cuando una exportación, un reporte o un cargue fallaba, la notificación quedaba para siempre en «Generando archivo».
- ❇️ Valor generado: La campana muestra el estado real de cada proceso (en proceso, listo, con errores o falló) y los cargues con errores ya no salen como éxito.
- 📚 Decisión técnica relevante: Un componente común registra el resultado de todos los procesos en segundo plano, y una tarea cada 15 minutos cierra los que quedaron huérfanos.
- ✅ Aprendizaje clave: Generalizar el patrón del único proceso que ya cerraba bien evita corregir cada caso por separado.
- 🚀 Mejora futura: Dividir el proceso de la liquidación mensual, que hoy es muy extenso, después de cubrir su cálculo con pruebas.

## AMI

### 11687 — Permiso y rastreo de ubicación · Pasó: desa y QA
- 🛠️ Problema abordado: Al negar o apagar la ubicación, la app se cerraba o mandaba a la configuración, y el rastreo no volvía al encender la ubicación.
- ❇️ Valor generado: Sin ubicación, el ingreso muestra «Ubicación requerida» sin cerrar la app, y el rastreo se retoma solo al encender la ubicación.
- 📚 Decisión técnica relevante: La app nunca abre la configuración por su cuenta: revisa la ubicación cada 5 segundos y muestra el formulario cuando se resuelve.
- ✅ Aprendizaje clave: Un servicio en segundo plano debe detenerse al cerrar sesión; si no, sigue enviando datos sin usuario.
- 🚀 Mejora futura: No requiere.

## Status

### 11997 — Advertencia al crear resúmenes · Pasó: desa, QA y prod
- 🛠️ Problema abordado: En ACUAGYR no se podía crear un resumen: aunque se eligiera la opción de cargue, salía que el campo era obligatorio.
- ❇️ Valor generado: Crear y editar resúmenes volvió a funcionar en producción.
- 📚 Decisión técnica relevante: La corrección se hizo solo en el front, enviando los campos con el nombre que espera la API; la API no se tocó.
- ✅ Aprendizaje clave: Ante un error de validación, lo primero es comparar lo que envía el front con lo que espera la API.
- 🚀 Mejora futura: No requiere.

### 12016 — Error en Reversiones · No pasó: solo desa
- 🛠️ Problema abordado: En Reversiones, «Calcular Campos» fallaba con un error de base de datos y el combo «Tipo Reversión» no cargaba.
- ❇️ Valor generado: «Calcular Campos» vuelve a funcionar en todos los formularios que lo usan, y el combo «Tipo Reversión» carga sus opciones.
- 📚 Decisión técnica relevante: Se corrigió en la API cómo se arma el periodo de la consulta, sin tocar las consultas guardadas en la base de cada ambiente.
- ✅ Aprendizaje clave: Corregir la pieza compartida arregla todos los formularios que la usan, no solo el del ticket.
- 🚀 Mejora futura: Las consultas que se arman reemplazando texto no se pueden parametrizar; falta replantear cómo se arman los resúmenes.
