# Backlog ODD · EmprendeU

Revisión del **28/11/2026** sobre `feat/ManualUsuario`, base `e0b4bc1`, con los cambios locales visibles en esa fecha. Los requisitos y casos de uso provienen del `doc/Grupo 4 Taller.pdf` (copia de trabajo del grupo) y del [plan de finalización](<../../doc/Plan de finalización EmprendeU para el agente.pdf>). Consulta el [método de seguimiento](../README.md), la [matriz de requisitos y CU](../traceability.md) y los [resultados por fecha](../verification.md).

## Estado por funcionalidad

El índice reúne **14 fichas y 104 tareas**. Por estado de implementación, hay 70 hechas, 21 parciales y 13 pendientes. La bitácora registra cuáles tienen evidencia de ejecución.

| Ficha | Alcance | Estado y siguiente trabajo |
|---|---|---|
| [F01 · Autenticación y roles](F01-auth-rbac.md) | RF01, CU01–CU03 | Login, recuperación y roles implementados. Verificar privilegios de BD y HTTPS del entorno de entrega. |
| [F02 · Emprendedores y emprendimientos](F02-entrepreneurs-ventures.md) | RF02, RF09, CU04–CU05, CU12, CU19–CU20, CU24, CU26 | Flujos implementados. Acordar la regla de duplicados de emprendimiento y cubrirla con pruebas. |
| [F03 · Gamificación](F03-gamification.md) | RF03–RF04, CU06–CU08 | Camino, XP e insignias implementados. Validar alcance del asesor y etapas del Camino del PDF. |
| [F04 · Mentorías](F04-mentoring.md) | RF05, RF14, CU09–CU10, CU15–CU18, CU22–CU23 | Flujo implementado. Registrar el recorrido entre web, API y móvil. |
| [F05 · Coach RAG](F05-ai-coach-rag.md) | RF06, RF08, CU11, CU31 | Coach conectado y local, fuentes y base documental implementados. Validar autorización, latencia y nuevo límite de carga. |
| [F06 · Bienestar](F06-sentiment-wellbeing.md) | RF07, RF11 | Clasificación, alertas y agregados por correo implementados. Completar alcance de lectura individual, privacidad agregada y sincronización móvil. |
| [F07 · Alertas de retención](F07-retention-alerts.md) | RF10, RF12, CU13, CU25 | Motor y panel implementados. Validar la unidad de análisis y registrar ejecución del job y recepción en el panel. |
| [F08 · Dashboard y reportes](F08-dashboard-reports.md) | RF13, CU14, CU21 | Panel filtrable y CSV/XLSX implementados. Medir respuesta y carga. |
| [F09 · Sincronización offline](F09-offline-sync-mobile.md) | RF15–RF16, apoyo a CU20 y CU22 | Caché y cola de compromisos/avances implementadas. Validar cobertura de bitácoras, almacenamiento y reconexión. |
| [F10 · Calidad y operación](F10-nonfunctional-ops.md) | RNF, RI, RBD, RD y RR transversales | Infraestructura en el repositorio. Falta evidencia de rendimiento, recuperación, iOS, usabilidad y revisión institucional. |
| [F11 · Capacitaciones](F11-training.md) | CU27–CU29 del plan | Catálogo, asistencia e inscripción implementados. Registrar flujo de punta a punta. |
| [F12 · Documentos](F12-venture-documents.md) | CU30 del plan | Subida, descarga y eliminación implementadas en web y app. Validar apertura en dispositivos. |
| [F13 · Avisos push](F13-push-notifications.md) | Ampliación del proyecto | Bandeja, avisos y recordatorios implementados. Validar entrega FCM en Android y configuración/entrega en iOS. |
| [F14 · Página pública y tutoriales](F14-landing-onboarding.md) | Ampliación del proyecto, apoyo a CU01 y CU26 | Portada y tutoriales implementados. Revisar los cambios visuales locales y registrar recorridos por rol. |

## Orden propuesto para continuar

| Prioridad | Tareas | Resultado de la iteración |
|---|---|---|
| 1 | [F06-T5/T6](F06-sentiment-wellbeing.md), [F03-T7](F03-gamification.md), [F05-T4](F05-ai-coach-rag.md), [F01-T8/T9](F01-auth-rbac.md) | Decisión y pruebas de alcance por rol, acceso documental, agregación y transporte seguro del entorno de entrega. |
| 2 | [F09-T5–T8](F09-offline-sync-mobile.md), [F06-T2](F06-sentiment-wellbeing.md) | Inventario offline y prueba de reconexión con reinicio, error y reintento. |
| 3 | [F10-T6/T7](F10-nonfunctional-ops.md), [F05-T9](F05-ai-coach-rag.md), [F08-T5](F08-dashboard-reports.md) | Restauración demostrada e informe de tiempos, concurrencia y recursos. |
| 4 | [F02-T8](F02-entrepreneurs-ventures.md), [F07-T8/T9](F07-retention-alerts.md), [F06-T7](F06-sentiment-wellbeing.md), [F10-T10](F10-nonfunctional-ops.md) | Reglas de duplicados e inactividad acordadas, recorrido de seguimiento visible y validación institucional. |
| 5 | [F04-T8](F04-mentoring.md), [F10-T5/T8/T9/T11](F10-nonfunctional-ops.md), [F11–F14](#estado-por-funcionalidad) | Evidencia de recorridos web/móvil, compatibilidad iOS, entrega de avisos y experiencia de usuario. |

## Cambios registrados en esta revisión

- CU30 ya tiene descarga en móvil. El índice y la ficha del CU ahora muestran su implementación y la aceptación pendiente en dispositivo.
- El coach usa Ollama en servidor y tiene modo local en Flutter. La ayuda del panel usa Gemini y tiene respaldo por guía.
- El backend recibe clasificaciones de sentimiento local, mientras la app todavía necesita conectar su cola a esa ruta. El correo semanal ya consolida totales y el acceso a series individuales tiene una tarea de alcance pendiente.
- Capacitaciones, documentos, push y onboarding tienen fichas propias. Los identificadores de F01–F10 y sus tareas se conservaron para continuar el seguimiento.
