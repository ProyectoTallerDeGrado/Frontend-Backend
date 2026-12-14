# F02 · Emprendedores, emprendimientos y admisión

**Estado:** recorrido de admisión y seguimiento verificado. Queda pendiente la regla de duplicados.

**Trazabilidad:** RF02 (p. 96), RF09 (p. 103), RBD07–RBD10. [CU04, CU05, CU12, CU19, CU20, CU24 y CU26](../../doc/CU/README.md).

## Objetivo y aceptación

Coordinación registra y actualiza los datos del emprendedor. El emprendimiento tiene ID único, uno o más integrantes y etapa vigente. El personal autorizado cambia la etapa según las reglas y consulta etapa anterior, nueva, fecha y responsable. El emprendedor consulta y edita los campos permitidos de su emprendimiento y registra hitos y necesidades.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F02-T1 | Hecho | BE | Alta transaccional de usuario y emprendedor con documento único y validación de campos. [Pruebas](../../Backend/EmprendeU/tests/test_entrepreneurs_api.py). |
| F02-T2 | Hecho | BE | Equipos con uno o más emprendedores y gestión de integrantes. [Pruebas](../../Backend/EmprendeU/tests/test_venture_members_api.py). |
| F02-T3 | Hecho | BE | Cambio a la siguiente etapa por personal autorizado. El historial y la auditoría registran la transición y el actor. [Pruebas de etapa](../../Backend/EmprendeU/tests/test_audit_ventures_api.py). |
| F02-T4 | Hecho | BE | Hitos, evidencia, necesidades y dificultades; rechazo de duplicados según reglas de esos casos. [Seguimiento](../../Backend/EmprendeU/tests/test_followup_api.py) · [Integridad](../../Backend/EmprendeU/tests/test_integrity_api.py). |
| F02-T5 | Hecho | BE/WEB/MOB | El panel conserva la contraseña temporal tras confirmar la admisión. Playwright verificó la copia y que al recargar se muestra solo el estado definitivo. Se comprobó el acceso en Flutter con la contraseña copiada. [CU26](<../../doc/CU/CU26 Gestionar Admision al Programa/README.md>) · [Playwright](../../Frontend/emprendeu/e2e/auth.spec.ts). |
| F02-T6 | Hecho | WEB | Listas de emprendedores y emprendimientos, edición, etapas e historial. [Emprendedores](../../Frontend/emprendeu/features/entrepreneurs/) · [Emprendimientos](../../Frontend/emprendeu/features/ventures/). |
| F02-T7 | Hecho | MOB/WEB | Consulta y edición del emprendimiento, historial y reporte de necesidades. La prueba con la API local confirmó que la necesidad enviada desde Flutter se ve en la bandeja de coordinación. [Emprendimientos](../../Frontend/app_emprendeu/lib/features/ventures/) · [Bitácora](../verification.md#29112026--recorrido-de-admisión-y-seguimiento). |
| F02-T8 | Pendiente | BE | RF02/RBD09. Hay validaciones para correo, documento, sesiones e hitos. Falta fijar y cubrir con pruebas la regla de duplicado de emprendimiento. |

## Siguiente iteración

- **F02-T8** Acordar qué datos identifican un duplicado de emprendimiento, incluido el caso de dos equipos con el mismo nombre. Añadir un caso RED para el duplicado real y uno para nombres válidos coincidentes. Implementar la regla y comprobar respuesta, persistencia y comportamiento ante altas simultáneas.

[Resultados de verificación de esta revisión](../verification.md)
