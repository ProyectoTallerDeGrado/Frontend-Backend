# F11 · Capacitaciones y asistencia

**Estado:** flujo implementado, con recorrido de asistencia por registrar

**Origen:** [plan de finalización](<../../doc/Plan de finalización EmprendeU para el agente.pdf>) y [CU27–CU29](../../doc/CU/README.md). Extensión del alcance académico de CU01–CU26.

## Objetivo y aceptación

El personal autorizado crea o actualiza capacitaciones, inscribe participantes y registra asistencia. El emprendedor consulta las capacitaciones, se inscribe en las disponibles y ve su estado. Repetir una inscripción conserva una sola participación y las acciones de personal respetan los permisos.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F11-T1 | Hecho | BE | Catálogo, creación, edición y consulta de capacitaciones en `/training`. [Rutas](../../Backend/EmprendeU/src/emprendeu/modules/training/router.py). |
| F11-T2 | Hecho | BE | Inscripción, participantes y asistencia, con validaciones de acceso y estado. [Pruebas de capacitación](../../Backend/EmprendeU/tests/test_training_documents_api.py). |
| F11-T3 | Hecho | WEB | Pantallas para catálogo, edición, participantes y asistencia. [Capacitaciones web](../../Frontend/emprendeu/features/training/). |
| F11-T4 | Hecho | MOB | Consulta e inscripción y visualización de asistencia. [Capacitaciones en app](../../Frontend/app_emprendeu/lib/features/training/) · [Pruebas](../../Frontend/app_emprendeu/test/features/training/). |
| F11-T5 | Hecho | BE/MOB | Aviso por capacitación nueva y por inscripción desde coordinación. [Pruebas de avisos](../../Backend/EmprendeU/tests/test_notifications_api.py) · [F13](F13-push-notifications.md). |
| F11-T6 | Pendiente | TRANS | Evidencia de un recorrido integrado desde la creación hasta la consulta de asistencia. |

## Siguiente iteración

**F11-T6** Crear una capacitación en el panel, inscribir una cuenta móvil, comprobar un solo participante al repetir la inscripción, registrar asistencia y verificar el estado visible en la app.

[Resultados de verificación de esta revisión](../verification.md)
