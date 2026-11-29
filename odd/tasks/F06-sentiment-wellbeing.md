# F06 · Sentimiento y bienestar

**Estado:** análisis y reporte implementados, con controles de privacidad y entrega pendientes

**Trazabilidad:** RF07 (p. 102), RF11 (p. 104), RNF11, RBD13–RBD14. Relacionado con [CU11](<../../doc/CU/CU11 Consultar Asistente Virtual/README.md>) y [F07](F07-retention-alerts.md).

## Objetivo y aceptación

El sistema procesa las interacciones definidas del coach, guarda el resultado con periodo y usa su evolución para señalar posibles necesidades de seguimiento. El personal autorizado consulta el detalle. Los usos agregados protegen la identidad y la interfaz presenta las señales como orientación.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F06-T1 | Hecho | BE | Clasificación léxica con refinamiento por modelo, índice −1 a 1, emoción, tema y riesgo. El registro de análisis no copia el texto ni vincula el mensaje en el flujo actual. El historial del chat conserva sus propios mensajes. [Servicio](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/service.py) · [Pruebas](../../Backend/EmprendeU/tests/test_wellbeing_api.py). |
| F06-T2 | Parcial | BE/MOB | `POST /ai/sentiment/sync` recibe clasificaciones con referencia idempotente. Falta conexión del coach móvil a esta ruta y cola para sus clasificaciones. [API](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/router.py) · [Coach móvil](../../Frontend/app_emprendeu/lib/features/ai_assistant/). |
| F06-T3 | Hecho | BE | Comparación de periodos con umbral de caída configurable y generación de señal. [Alertas](../../Backend/EmprendeU/src/emprendeu/modules/alerts/service.py) · [Pruebas](../../Backend/EmprendeU/tests/test_alerts_indicators_api.py). |
| F06-T4 | Hecho | BE/TRANS | Job semanal de correo a coordinación y administración con totales por nivel y señales, sin nombres. [Job](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/jobs.py) · [Prueba](../../Backend/EmprendeU/tests/test_wellbeing_api.py). |
| F06-T5 | Parcial | BE/TRANS | El correo semanal entrega totales. La tabla individual conserva `emprendedorid` y el listado de bienestar presenta resúmenes por persona. Falta acordar cómo se publicarán los agregados, incluida la protección de grupos pequeños. [Modelo](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/models.py). |
| F06-T6 | Parcial | BE | El listado y detalle de bienestar acotan al asesor por asignación y el detalle se audita. La ruta `GET /ai/sentiment/{emprendedor_id}` aplica permiso de personal y consulta la serie por ID sin el filtro de asignación del detalle. [Rutas](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/router.py) · [Pruebas de alcance](../../Backend/EmprendeU/tests/test_wellbeing_api.py). |
| F06-T7 | Parcial | WEB | Alertas muestra que la señal no constituye diagnóstico. El correo enlaza a `/wellbeing` y la revisión no encontró esa pantalla en el árbol web. [Parámetros](../../Frontend/emprendeu/features/alerts/components/tracking-form.tsx) · [Correo](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/service.py#L885). |

## Siguiente iteración

1. **F06-T6** Aplicar y probar una regla consistente de alcance a toda lectura individual. El resultado esperado es 403 para un asesor con permisos que consulta una persona fuera de sus asignaciones autorizadas.
2. **F06-T5** Acordar con el CIE-U el uso agregado, el tamaño mínimo del grupo y la retención de datos. Verificar que la salida carece de identificadores y que protege grupos pequeños.
3. **F06-T2 y F09-T7** Encolar la clasificación local y sincronizar con una referencia estable. Verificar reintento sin duplicados y ausencia de texto en el envío.
4. **F06-T7** Corregir el destino del correo o entregar la vista autorizada. Registrar un recorrido desde un correo de prueba hasta una pantalla con el aviso de orientación.

[Resultados de verificación de esta revisión](../verification.md)
