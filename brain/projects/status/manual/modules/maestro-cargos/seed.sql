-- Escenario presentable del Maestro de cargos para las capturas del manual.
--
-- Los responsables de la base local tienen nombres y correos de personas reales, que no se
-- pueden publicar. Este seed deja un cargo con dos responsables ficticios y un tercer usuario
-- ficticio para mostrar la busqueda al agregar. Los documentos 999000001..3 no existen en local.
-- Idempotente. Se deshace con limpiar.sql.

insert into gestor_maestros.mt_cargos (nombre, clasificacion, estado, fecha_creacion)
select 'Coordinador De Calidad', 'Gestion De Calidad', true, now()
where not exists (select 1 from gestor_maestros.mt_cargos where nombre = 'Coordinador De Calidad');

insert into public.usuarios (documento, nombre, estado, email, password, telefono, renovarclave, idmodulo)
select v.documento, v.nombre, true, v.email, 'sin-uso', v.telefono, false, '2'
from (values
  (999000001, 'Laura Méndez Ríos', 'laura.mendez@empresa.com', '3104567890'),
  (999000002, 'Carlos Pardo Vélez', 'carlos.pardo@empresa.com', '3157894561'),
  (999000003, 'Andrea Suárez León', 'andrea.suarez@empresa.com', null)
) as v(documento, nombre, email, telefono)
where not exists (select 1 from public.usuarios u where u.documento = v.documento);

insert into gestor_maestros.mt_responsables
  (idcargo, documento, nombre, correo, telefono, estado, creado_por, fecha_creacion, modificado_por, fecha_modificacion)
select c.id, u.documento::text, u.nombre, u.email, u.telefono, v.estado, 100, now(), 100, now()
from gestor_maestros.mt_cargos c
cross join (values (999000002, true), (999000003, false)) as v(documento, estado)
join public.usuarios u on u.documento = v.documento
where c.nombre = 'Coordinador De Calidad'
  and not exists (select 1 from gestor_maestros.mt_responsables r where r.documento = u.documento::text);
