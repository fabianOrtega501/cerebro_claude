-- Escenario presentable del maestro Periodos Facturación (Green > Maestros > General).
-- Cuatro vigencias mensuales de PACARIBE (empresa 2): tres abiertas, dos de ellas con
-- departamento y municipio (CUNDINAMARCA, CHIA y ZIPAQUIRA por código DANE), y una cerrada.
-- Idempotente: cada vigencia se inserta solo si su código externo no existe en la empresa.
-- created_by 76 es el usuario de pruebas en la base local. Al terminar se borran con
-- `delete from wastes.billing_periods where company_id = 2 and external_code between 3101 and 3104;`.

insert into wastes.billing_periods
    (company_id, department_id, municipalitie_id, external_code, init_date, end_date, expiration_date, cycle_name,
     created_by, updated_by, active, created_at, updated_at)
select 2, v.department_id,
       (select m.id from public.municipalities m where m.department_id = v.department_id and m.code_dane = v.dane order by m.id limit 1),
       v.external_code, v.init_date, v.end_date, v.expiration_date, v.cycle_name, 76, 76, v.active, now(), now()
from (values
    (3101, 25, 25175, date '2026-09-01', date '2026-09-30', date '2026-10-10', 'SEPTIEMBRE/26', true),
    (3102, 25, 25899, date '2026-10-01', date '2026-10-31', date '2026-11-10', 'OCTUBRE/26', true),
    (3103, null, null, date '2026-11-01', date '2026-11-30', date '2026-12-10', 'NOVIEMBRE/26', true),
    (3104, null, null, date '2026-12-01', date '2026-12-31', date '2027-01-10', 'DICIEMBRE/26', false)
) as v(external_code, department_id, dane, init_date, end_date, expiration_date, cycle_name, active)
where not exists (
    select 1 from wastes.billing_periods b where b.company_id = 2 and b.external_code = v.external_code
);
