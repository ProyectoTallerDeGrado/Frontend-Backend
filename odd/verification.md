# Bitácora de verificación ODD

## 28/11/2026 · Revisión del backlog

**Base:** `e0b4bc1` en `feat/ManualUsuario`; la revisión incluye cambios sin commit que ya estaban en la copia de trabajo. **Alcance:** PDF del Grupo 4, fichas F01–F14, documentación de CU, implementación y pruebas referenciadas en las fichas. Los cambios de esta revisión son documentales.

| Plataforma | Comprobación | Resultado |
|---|---|---|
| BE | `.venv/bin/ruff check .` y `.venv/bin/ruff format --check .` | Sin problemas; 177 archivos ya formateados. |
| BE | `.venv/bin/pytest --collect-only -q` | 149 pruebas detectadas. |
| BE | Pytest con `--noconftest` para pruebas aisladas de XLSX, seguridad, paginación y configuración | 10 pasaron, 4 deseleccionadas. [Pruebas de infraestructura](../Backend/EmprendeU/tests/test_infra.py) · [XLSX](../Backend/EmprendeU/tests/test_xlsx_export.py). |
| BE | Suite completa de API con PostgreSQL/pgvector | Pendiente. El entorno restringe el acceso al socket de Docker. La fixture principal recrea el esquema de la base de pruebas y requiere una instancia aislada. [Fixture BE](../Backend/EmprendeU/conftest.py). |
| WEB | `node_modules/.bin/vitest run` | 30 pruebas pasaron en 7 archivos. |
| WEB | `node_modules/.bin/eslint .` | 0 errores, 7 advertencias por variables sin uso en la escena de la mascota ya presente en la copia de trabajo. La revisión usó la versión local de `mascot-scene.ts`. |
| WEB | `node_modules/.bin/tsc --noEmit --incremental false` | Salida 0. |
| WEB | Build y Playwright | Pendientes en esta revisión. El recorrido de login usa API con datos demo y Playwright levanta el portal en un puerto local. [Configuración](../Frontend/emprendeu/playwright.config.ts). |
| MOB | `flutter --no-version-check analyze --no-pub` | Sin problemas. |
| MOB | `flutter --no-version-check test --no-pub` | Bloqueado antes de cargar las pruebas. El entorno rechazó la apertura de un socket local en `127.0.0.1` con `Operation not permitted`. Integración con API y pruebas en dispositivo quedan pendientes. |
| ODD | Comprobación de enlaces, identificadores y trazabilidad | 104 tareas con IDs consecutivos por ficha, enlaces relativos válidos y cobertura documental de los 71 requisitos del cap. 4 y los 31 CU. |
| TRANS | Pruebas de entorno y aceptación | Pendientes para HTTPS de entrega, rendimiento, respaldo restaurado, iOS, entrega FCM y recorrido offline en dispositivo. |

Vitest, ESLint y TypeScript se ejecutaron con los binarios instalados del proyecto. El comando con pnpm no pudo abrir el bloqueo del almacén de paquetes en este entorno.

## 26/11/2026 · Evidencia registrada en el índice anterior

El índice anterior registraba 30 pruebas Vitest y lint web sin errores. En Flutter registraba análisis limpio, 206 pruebas aprobadas y 4 de integración opt-in omitidas. Para esa fecha registraba como pendientes la suite del backend, build web, Playwright e integración móvil. El resumen se conserva como antecedente del índice.

## 15–17/11/2026 · Evidencia histórica de funcionalidades

El [catálogo de CU](../doc/CU/README.md) registra verificaciones generales del 15/11. La [guía push](../doc/notificaciones-push.md) registra pruebas del backend con PostgreSQL, Flutter y Android, además de pruebas del registro de dispositivos contra la API de desarrollo. Esas ejecuciones tienen sus condiciones y fechas en las fuentes.

## Formato para la siguiente entrada

| Fecha | Tarea ODD | Commit o versión | Ambiente y datos de prueba | Comando o recorrido | Resultado y evidencia |
|---|---|---|---|---|---|
| AAAA-MM-DD | Fxx-Tn | Identificador reproducible | Plataforma, versión, actor y conjunto de prueba | Comando exacto o pasos de aceptación | Aprobado, fallido o bloqueado, con medición, salida breve o enlace |
