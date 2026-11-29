# F07 · Retención y alertas de seguimiento

**Estado:** detección y gestión implementadas, con ejecución operativa por registrar

**Trazabilidad:** RF10 (pp. 103–104), RF12 (pp. 104–105). [CU13 y CU25](../../doc/CU/README.md).

## Objetivo y aceptación

El sistema evalúa la actividad y genera una alerta cuando se cumple una regla configurada. La alerta identifica el emprendimiento y la condición, conserva el estado del emprendimiento y de la cuenta, y queda disponible para que coordinación o asesoría autorizada la revise o atienda.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F07-T1 | Hecho | BE | El login registra el último acceso. El motor de inactividad usa la última mentoría, avance o reto del emprendimiento y toma su fecha de creación si carece de actividad. [Registro de acceso](../../Backend/EmprendeU/src/emprendeu/modules/users/service.py) · [Regla de actividad](../../Backend/EmprendeU/src/emprendeu/modules/alerts/service.py). |
| F07-T2 | Hecho | BE | Parámetros de inactividad, caída del ánimo, plazo y alcance de notificación, con validación y auditoría. [Pruebas](../../Backend/EmprendeU/tests/test_alerts_indicators_api.py). |
| F07-T3 | Hecho | BE/TRANS | Evaluación por demanda y tarea periódica para el despliegue. [API](../../Backend/EmprendeU/src/emprendeu/modules/alerts/router.py) · [Job](../../Backend/EmprendeU/src/emprendeu/modules/alerts/jobs.py). |
| F07-T4 | Hecho | BE | Generación por inactividad, compromisos vencidos y señales de ánimo, con deduplicación y consulta según rol. [Pruebas de reglas](../../Backend/EmprendeU/tests/test_alerts_indicators_api.py). |
| F07-T5 | Hecho | BE | Cambios entre estados de revisión, atención y descarte. La atención conserva el responsable. [API](../../Backend/EmprendeU/src/emprendeu/modules/alerts/router.py). |
| F07-T6 | Hecho | WEB | Bandeja de alertas, detalle y parámetros. [Pantallas](../../Frontend/emprendeu/features/alerts/). |
| F07-T7 | Hecho | BE/MOB | Bandeja y push para eventos del programa. La aceptación de las alertas RF12 se registra con el canal del personal y su alcance. [Avisos móviles (F13)](F13-push-notifications.md). |
| F07-T8 | Pendiente | TRANS | Evidencia de ejecución del job y disponibilidad de una alerta del RF12 en el canal del personal. |
| F07-T9 | Parcial | BE/TRANS | RF10 describe actividad del emprendedor y el motor la consolida por emprendimiento. Acordar el alcance para equipos y si se incluye el último acceso en la regla. |

## Siguiente iteración

**F07-T8** Usar datos de prueba con actividad por debajo y por encima del umbral. Confirmar ventana y condición, una sola alerta tras dos evaluaciones, visibilidad por rol, revisión/atención y conservación del estado original del emprendimiento.

**F07-T9** Contrastar un equipo con un integrante activo y otro inactivo, y un caso con acceso reciente y sin avances. Registrar el criterio acordado y las pruebas correspondientes.

[Resultados de verificación de esta revisión](../verification.md)
