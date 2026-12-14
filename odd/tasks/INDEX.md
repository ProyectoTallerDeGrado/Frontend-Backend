# Backlog ODD · EmprendeU

Revisión del **29/11/2026** sobre `main`, commit `6a8d109`. Los requisitos y casos de uso provienen del `doc/Grupo 4 Taller.pdf` (copia de trabajo del grupo) y del [plan de finalización](<../../doc/Plan de finalización EmprendeU para el agente.pdf>). Consulta el [método de seguimiento](../README.md), la [matriz de requisitos y CU](../traceability.md) y los [resultados por fecha](../verification.md).

## Estado por funcionalidad

El índice reúne **14 fichas y 104 tareas**. Hay 71 hechas, 24 parciales y 9 pendientes. La bitácora registra cuáles tienen evidencia de ejecución.

| Ficha | Alcance | Estado y siguiente trabajo |
|---|---|---|
| [F01 · Autenticación y roles](F01-auth-rbac.md) | RF01, CU01–CU03 | Login, recuperación y roles implementados. Verificar privilegios de BD y HTTPS del entorno de entrega. |
| [F02 · Emprendedores y emprendimientos](F02-entrepreneurs-ventures.md) | RF02, RF09, CU04–CU05, CU12, CU19–CU20, CU24, CU26 | Recorrido web y móvil registrado. Coordinación puede copiar la contraseña de admisión. Falta acordar la regla de duplicados. |
| [F03 · Gamificación](F03-gamification.md) | RF03–RF04, CU06–CU08 | Camino, XP e insignias implementados. Se verificó el alcance del asesor. Falta validar las etapas del Camino del PDF. |
| [F04 · Mentorías](F04-mentoring.md) | RF05, RF14, CU09–CU10, CU15–CU18, CU22–CU23 | Flujo implementado. Registrar el recorrido entre web, API y móvil. |
| [F05 · Coach RAG](F05-ai-coach-rag.md) | RF06, RF08, CU11, CU31 | RAG verificado en el servidor local y en Android sin red. Quedan abiertas la descarga pública del modelo en Android, la relevancia de las citas y la comprobación en EC2. |
| [F06 · Bienestar](F06-sentiment-wellbeing.md) | RF07, RF11 | Alcance de lectura individual verificado. Quedan pendientes privacidad agregada y sincronización móvil. |
| [F07 · Alertas de retención](F07-retention-alerts.md) | RF10, RF12, CU13, CU25 | Motor y panel implementados. Validar la unidad de análisis y registrar ejecución del job y recepción en el panel. |
| [F08 · Dashboard y reportes](F08-dashboard-reports.md) | RF13, CU14, CU21 | Panel filtrable y CSV/XLSX implementados. Medir respuesta y carga. |
| [F09 · Sincronización offline](F09-offline-sync-mobile.md) | RF15–RF16, apoyo a CU20 y CU22 | La cola persistió tras cerrar y abrir en modo avión. El teléfono sincronizó después de reconectar e iniciar sesión de nuevo. |
| [F10 · Calidad y operación](F10-nonfunctional-ops.md) | RNF, RI, RBD, RD y RR transversales | Infraestructura en el repositorio. Falta evidencia de rendimiento, recuperación, iOS, usabilidad y revisión institucional. |
| [F11 · Capacitaciones](F11-training.md) | CU27–CU29 del plan | Catálogo, asistencia e inscripción implementados. Registrar flujo de punta a punta. |
| [F12 · Documentos](F12-venture-documents.md) | CU30 del plan | Subida, descarga y eliminación implementadas en web y app. Apertura de PNG verificada en Android físico. |
| [F13 · Avisos push](F13-push-notifications.md) | Ampliación del proyecto | Entrega FCM verificada en Android de depuración. Falta probar la apertura desde el aviso, la compilación release y la entrega en iOS. |
| [F14 · Página pública y tutoriales](F14-landing-onboarding.md) | Ampliación del proyecto, apoyo a CU01 y CU26 | La portada pasó en Chromium y se verificó el tutorial del asesor. Falta cubrir los otros roles, el móvil y el rendimiento de la mascota. |

## Orden propuesto para continuar

| Prioridad | Tareas | Resultado de la iteración |
|---|---|---|
| 1 | [F05-T5](F05-ai-coach-rag.md) | Comprobar una consulta con fuentes desde la app contra los modelos provisionados en EC2. |
| 2 | [F05-T4/T8](F05-ai-coach-rag.md), [F09-T5–T8](F09-offline-sync-mobile.md), [F06-T2/T5](F06-sentiment-wellbeing.md), [F01-T8/T9](F01-auth-rbac.md) | Prueba en teléfono con reinicio, pérdida de red y reintento. Acordar publicación del corpus, datos de bienestar y controles del entorno de entrega. |
| 3 | [F10-T6/T7](F10-nonfunctional-ops.md), [F05-T9](F05-ai-coach-rag.md), [F08-T5](F08-dashboard-reports.md) | Restauración demostrada e informe de tiempos, concurrencia y recursos. |
| 4 | [F02-T8](F02-entrepreneurs-ventures.md), [F07-T8/T9](F07-retention-alerts.md), [F06-T7](F06-sentiment-wellbeing.md), [F10-T10](F10-nonfunctional-ops.md) | Reglas de duplicados e inactividad acordadas, recorrido de seguimiento visible y validación institucional. |
| 5 | [F04-T8](F04-mentoring.md), [F10-T5/T8/T9/T11](F10-nonfunctional-ops.md), [F11–F14](#estado-por-funcionalidad) | Evidencia de recorridos web/móvil, compatibilidad iOS, entrega de avisos y experiencia de usuario. |

La [bitácora](../verification.md) registra la revisión del chatbot y el [recorrido de admisión y seguimiento](../verification.md#29112026--recorrido-de-admisión-y-seguimiento).
