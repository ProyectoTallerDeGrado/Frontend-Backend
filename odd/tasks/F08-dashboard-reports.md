# F08 · Dashboard ejecutivo y reportes

**Estado:** indicadores y exportación implementados, con rendimiento por medir

**Trazabilidad:** RF13 (p. 105), RNF01, RNF04, RI-03, RR-05. [CU14 y CU21](../../doc/CU/README.md).

## Objetivo y aceptación

Coordinación consulta indicadores consolidados de emprendedores, etapas, actividad, mentorías y seguimiento. Los filtros por periodo y etapa se reflejan en la vista y los reportes; los datos provienen de registros del sistema. El panel restringe el acceso y la exportación coincide con el conjunto filtrado.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F08-T1 | Hecho | BE | Resumen y dashboard con filtros de periodo y etapa. [Pruebas](../../Backend/EmprendeU/tests/test_dashboard_reports_api.py). |
| F08-T2 | Hecho | BE | Puntaje de salud con reglas de urgencia y motivos. [Cálculo](../../Backend/EmprendeU/src/emprendeu/modules/indicators/health.py) · [Pruebas](../../Backend/EmprendeU/tests/test_alerts_indicators_api.py). |
| F08-T3 | Hecho | BE | Vista previa y exportación CSV/XLSX. [Rutas](../../Backend/EmprendeU/src/emprendeu/modules/indicators/router.py) · [Prueba XLSX](../../Backend/EmprendeU/tests/test_xlsx_export.py). |
| F08-T4 | Hecho | WEB | Dashboard y reportes del panel, filtros y opciones de descarga según permisos. [Indicadores web](../../Frontend/emprendeu/features/indicators/). |
| F08-T5 | Pendiente | BE/WEB/TRANS | Medir carga del panel, consultas de base y exportación con datos y filtros representativos. |

## Siguiente iteración

**F08-T5** Medir consulta SQL, respuesta HTTP y carga visible por separado. Registrar tamaño de los datos, filtros, repeticiones, p50/p95, errores y cantidad de filas exportadas. Evaluar los 3 s de carga inicial de RR-02 y la referencia de consultas habituales de menos de 1 s de RR-05 dentro de [F10-T7](F10-nonfunctional-ops.md). RNF04 pide optimizar la carga consolidada y carece de un umbral propio.

[Resultados de verificación de esta revisión](../verification.md)
