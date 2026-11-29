# F10 · Calidad, arquitectura y operación

**Estado:** infraestructura en el repositorio, con validación operativa pendiente

**Trazabilidad:** RNF01, RNF03–RNF06, RNF12–RNF14; RI-01–RI-05, RI-07–RI-08; RBD01–RBD02, RBD15–RBD16; RD01, RD04–RD06; RR-02–RR-05, RR-07 (cap. 4, pp. 108–117).

## Objetivo y aceptación

El backend, la web y el móvil usan el contrato común. Se comprueban las metas de rendimiento del PDF, la navegación por rol, la portabilidad y la recuperación de la base. Los errores de conexión, sincronización e IA dejan datos de diagnóstico adecuados y se protege la información sensible.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F10-T1 | Hecho | TRANS | Contenedores y pipelines de verificación y despliegue a EC2. [Workflows](../../.github/workflows/) · [Guía AWS](../../doc/despliegue-aws.md). |
| F10-T2 | Parcial | BE/MOB | Logging estructurado y correlación por `X-Request-ID`. Falta evidencia de eventos de conexión, sync e inferencia y de los campos que se excluyen. [Logging](../../Backend/EmprendeU/src/emprendeu/core/logging.py). |
| F10-T3 | Hecho | BE/WEB/MOB | Backend modular separado por responsabilidades, API versionada y PostgreSQL con Alembic. Las tres aplicaciones comparten el contrato HTTP. [Arquitectura](../../AGENTS.md) · [Infra](../../Backend/EmprendeU/tests/test_infra.py). |
| F10-T4 | Hecho | MOB | Una base Flutter con proyectos Android e iOS. [App](../../Frontend/app_emprendeu/README.md). |
| F10-T5 | Parcial | MOB/TRANS | Hay proyecto iOS y el CI móvil analiza y prueba en Ubuntu. Falta compilación y recorrido de aceptación en iOS. [CI móvil](../../.github/workflows/mobile.yml). |
| F10-T6 | Parcial | TRANS | RBD15–RBD16. La guía contiene comandos y ejemplo de programación. Falta evidencia de respaldo programado y recuperación a partir de una copia. [Respaldo y recuperación](../../doc/despliegue-aws.md#6-operación). |
| F10-T7 | Pendiente | TRANS | Medir carga inicial, operaciones, consultas, concurrencia, memoria y CPU. El tiempo RAG se registra en F05-T9 y el dashboard en F08-T5. |
| F10-T8 | Parcial | WEB/MOB | Diseño adaptable y componentes existentes. Falta validar render y navegación en escritorio, tableta y celular. [Diseño web](../../Frontend/emprendeu/design.md) · [Diseño móvil](../../Frontend/app_emprendeu/design.md). |
| F10-T9 | Parcial | WEB/MOB | Controles de carga, envío y sincronización existentes. Falta comprobar retroalimentación en IA, avances, reportes y pérdida de red según RI-03. |
| F10-T10 | Pendiente | TRANS | RD06. Validar flujos, roles, etapas y parámetros con los reglamentos y responsables del CIE-U. |
| F10-T11 | Parcial | WEB/MOB | RNF05–RNF06/RI-02. Hay menú por permisos y navegación móvil por pestañas. Falta una revisión con usuarios representativos de cada rol. [Tutorial y navegación](F14-landing-onboarding.md). |

## Siguiente iteración

- **F10-T7** Ejecutar una línea base con volumen y mezcla de operaciones registrados. RNF01 pide menos de 3 s bajo conectividad normal; RR-02 y RR-03 fijan hasta 3 s para carga inicial y operaciones, y RR-05 usa menos de 1 s como referencia preferente para consultas habituales. Medir p50/p95, tasa de errores, CPU y memoria por nivel de concurrencia. Acordar la concurrencia y degradación aceptables para RNF03/RR-04, ya que el PDF no fija un número de usuarios ni un porcentaje. Registrar cómo recuperan recursos los procesos al terminar para RR-07.
- **F10-T6** Generar un respaldo de prueba y restaurarlo en una base aislada. Registrar fecha, duración, versión, integridad del archivo y conteos de entidades relacionadas. Confirmar aparte la programación, ubicación y retención acordadas.
- **F10-T2** Registrar muestras depuradas de fallas de red, sincronización e IA con el identificador de petición cuando corresponda. Comprobar que no contienen credenciales, texto privado ni tokens.
- **F10-T5, F10-T8, F10-T9 y F10-T11** Registrar matriz de dispositivos y recorridos, incluida una compilación iOS y las funciones principales de la app.
- **F10-T10** Registrar la revisión institucional, fecha, responsables, puntos aceptados y ajustes derivados.

[Resultados de verificación de esta revisión](../verification.md)
