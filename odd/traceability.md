# Trazabilidad del PDF y los casos de uso

Fuente principal: `doc/Grupo 4 Taller.pdf` (copia de trabajo del grupo). La matriz usa el capítulo 4 (SRS, pp. 76–117) y el capítulo 5 (actores, prioridades y casos de uso, pp. 118–157). Los capítulos 6–7 (pp. 158–262) sirven de referencia de análisis, arquitectura e interfaces. Los capítulos 8–9 introducen implementación y pruebas. La evidencia de esta revisión está en la [bitácora](verification.md).

## Requisitos funcionales

| PDF | Alcance | Ficha y tareas de referencia |
|---|---|---|
| RF01 | Autenticación y RBAC | [F01](tasks/F01-auth-rbac.md) T1–T5 |
| RF02 | Alta y datos de emprendedores y startups | [F02](tasks/F02-entrepreneurs-ventures.md) T1–T2, T4, T6–T8 |
| RF03 | Progresión por etapas y retos | [F03](tasks/F03-gamification.md) T1, T4–T5, T7–T8 |
| RF04 | Puntos de experiencia e insignias | [F03](tasks/F03-gamification.md) T1–T4, T6 |
| RF05 | Habilitar agenda de mentorías bajo condiciones | [F04](tasks/F04-mentoring.md) T2–T3, T6–T8 |
| RF06 | Chat con el coach | [F05](tasks/F05-ai-coach-rag.md) T1, T3, T5, T8 |
| RF07 | Clasificación de sentimiento y anonimización | [F06](tasks/F06-sentiment-wellbeing.md) T1–T2, T4–T7 |
| RF08 | Búsqueda semántica y control del corpus | [F05](tasks/F05-ai-coach-rag.md) T2–T4, T7–T8, T10 |
| RF09 | Cambio e historial de etapa | [F02](tasks/F02-entrepreneurs-ventures.md) T3, T6–T7 |
| RF10 | Evaluación periódica de inactividad | [F07](tasks/F07-retention-alerts.md) T1–T4, T6, T8–T9 |
| RF11 | Detección de caída de sentimiento | [F06](tasks/F06-sentiment-wellbeing.md) T3, T6–T7 |
| RF12 | Alertas automáticas de retención | [F07](tasks/F07-retention-alerts.md) T2–T6, T8 |
| RF13 | Dashboard ejecutivo | [F08](tasks/F08-dashboard-reports.md) T1–T2, T4–T5 |
| RF14 | Disponibilidad y horarios de mentoría | [F04](tasks/F04-mentoring.md) T1, T3, T6–T8 |
| RF15 | Caché local de tareas, avances y bitácoras | [F09](tasks/F09-offline-sync-mobile.md) T1–T2, T5, T7–T8 |
| RF16 | Sincronización al recuperar conexión | [F09](tasks/F09-offline-sync-mobile.md) T3–T4, T6–T8 |

## Calidad, interfaces, datos, diseño y rendimiento

| PDF | Alcance | Ficha y tareas de referencia |
|---|---|---|
| RNF01, RNF03, RNF04 | Tiempos habituales, concurrencia y rendimiento de indicadores | [F10](tasks/F10-nonfunctional-ops.md) T7 · [F08](tasks/F08-dashboard-reports.md) T5 |
| RNF02 | Respuesta del asistente | [F05](tasks/F05-ai-coach-rag.md) T9 |
| RNF05, RNF06 | Usabilidad web/móvil y funciones principales | [F10](tasks/F10-nonfunctional-ops.md) T11 · [F14](tasks/F14-landing-onboarding.md) T2–T5 |
| RNF07, RNF08 | Continuidad offline y sincronización sin pérdidas | [F09](tasks/F09-offline-sync-mobile.md) T1–T8 |
| RNF09, RNF10 | HTTPS, tokens, permisos y alcance | [F01](tasks/F01-auth-rbac.md) T1–T5, T8–T9 · [F03](tasks/F03-gamification.md) T7 · [F06](tasks/F06-sentiment-wellbeing.md) T6 |
| RNF11 | Privacidad y uso orientativo del análisis | [F06](tasks/F06-sentiment-wellbeing.md) T1, T5–T7 |
| RNF12, RNF13, RNF14 | Flutter Android/iOS, arquitectura y logging | [F10](tasks/F10-nonfunctional-ops.md) T2–T5 |
| RI-01, RI-02, RI-03 | Adaptación, navegación y estados visuales | [F10](tasks/F10-nonfunctional-ops.md) T8–T9, T11 |
| RI-04, RI-05 | API y PostgreSQL | [F10](tasks/F10-nonfunctional-ops.md) T3 |
| RI-06 | Integración LLM y RAG | [F05](tasks/F05-ai-coach-rag.md) T1–T2, T5, T8–T9 |
| RI-07, RI-08 | Compatibilidad móvil y navegadores de escritorio | [F10](tasks/F10-nonfunctional-ops.md) T4–T5, T8 |
| RI-09 | HTTPS | [F01](tasks/F01-auth-rbac.md) T9 |
| RI-10 | Comunicación para sincronización offline | [F09](tasks/F09-offline-sync-mobile.md) T3–T4, T6–T8 |
| RBD01, RBD02 | Persistencia ACID y modelo central | [F10](tasks/F10-nonfunctional-ops.md) T3 |
| RBD03, RBD04 | pgvector y recuperación semántica | [F05](tasks/F05-ai-coach-rag.md) T2, T4 |
| RBD05, RBD06 | Motor embebido y cola local | [F09](tasks/F09-offline-sync-mobile.md) T2–T5, T7–T8 |
| RBD07, RBD08, RBD09, RBD10 | Integridad, equipos, duplicados e historial | [F02](tasks/F02-entrepreneurs-ventures.md) T1–T4, T8 · [F04](tasks/F04-mentoring.md) T1, T3 |
| RBD11, RBD12 | Acceso a la base y hash de contraseñas | [F01](tasks/F01-auth-rbac.md) T1, T8 |
| RBD13, RBD14 | Anonimización o seudonimización y minimización | [F06](tasks/F06-sentiment-wellbeing.md) T1–T2, T5–T6 |
| RBD15, RBD16 | Respaldo periódico y restauración | [F10](tasks/F10-nonfunctional-ops.md) T6 |
| RD01, RD04 | Web y móvil, separación de responsabilidades | [F10](tasks/F10-nonfunctional-ops.md) T3–T4 |
| RD02 | Offline-first | [F09](tasks/F09-offline-sync-mobile.md) T1–T8 |
| RD03, RD05, RD07 | IA local, PostgreSQL/pgvector y asistencia complementaria | [F05](tasks/F05-ai-coach-rag.md) T2–T3, T5, T8 · [F10](tasks/F10-nonfunctional-ops.md) T3 |
| RD06 | Reglamentos y procesos institucionales | [F10](tasks/F10-nonfunctional-ops.md) T10 |
| RR-01, RR-08 | Latencia del asistente y recuperación limitada | [F05](tasks/F05-ai-coach-rag.md) T2, T9 |
| RR-02, RR-03, RR-04, RR-05, RR-07 | Carga de interfaces, operaciones, concurrencia, consultas y recursos | [F10](tasks/F10-nonfunctional-ops.md) T7 · [F08](tasks/F08-dashboard-reports.md) T5 |
| RR-06 | Sincronización sin bloquear la interfaz | [F09](tasks/F09-offline-sync-mobile.md) T6–T8 |

## Casos de uso

Los ID y las prioridades de CU01–CU26 están en las tablas 27–28 del PDF (pp. 120–121). CU27–CU31 se documentan en el [plan de finalización](<../doc/Plan de finalización EmprendeU para el agente.pdf>). Cada ficha del [catálogo de CU](../doc/CU/README.md) contiene el caso detallado y su implementación.

| Casos | Ficha principal |
|---|---|
| CU01 iniciar sesión, CU02 gestionar usuarios, CU03 gestionar roles y permisos | [F01](tasks/F01-auth-rbac.md) |
| CU04 registrar emprendedor, CU05 gestionar emprendimiento, CU12 etapas, CU19 historial, CU20 hitos, CU24 necesidades, CU26 admisión | [F02](tasks/F02-entrepreneurs-ventures.md) · [F09](tasks/F09-offline-sync-mobile.md) para avances sin conexión |
| CU06 progreso gamificado, CU07 registrar reto, CU08 XP e insignias | [F03](tasks/F03-gamification.md) |
| CU09 asignar asesor, CU10 agendar, CU15 disponibilidad, CU16 sesión, CU17 recomendaciones, CU18 compromisos, CU22 tareas, CU23 sesiones programadas | [F04](tasks/F04-mentoring.md) · [F09](tasks/F09-offline-sync-mobile.md) para compromisos sin conexión |
| CU11 consultar asistente | [F05](tasks/F05-ai-coach-rag.md) · [F06](tasks/F06-sentiment-wellbeing.md) para el análisis |
| CU13 alertas, CU25 parámetros de seguimiento | [F07](tasks/F07-retention-alerts.md) |
| CU14 dashboard, CU21 reportes | [F08](tasks/F08-dashboard-reports.md) |
| CU27 gestionar capacitaciones, CU28 participantes y asistencia, CU29 consultar capacitaciones | [F11](tasks/F11-training.md) |
| CU30 gestionar documentos | [F12](tasks/F12-venture-documents.md) |
| CU31 gestionar base de conocimiento | [F05](tasks/F05-ai-coach-rag.md) |
| Ampliación operativa de avisos | [F13](tasks/F13-push-notifications.md) |
| Ampliación de página pública y tutoriales | [F14](tasks/F14-landing-onboarding.md) |
