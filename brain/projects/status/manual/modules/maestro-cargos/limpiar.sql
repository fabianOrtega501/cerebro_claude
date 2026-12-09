-- Deshace seed.sql y lo que la captura haya agregado: responsables, usuarios y cargos de prueba.

delete from gestor_maestros.mt_responsables where documento in ('999000001', '999000002', '999000003');
delete from public.usuarios where documento in (999000001, 999000002, 999000003);
delete from gestor_maestros.mt_cargos where nombre in ('Coordinador De Calidad', 'Analista De Calidad');
