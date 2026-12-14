# Bitácora de verificación ODD

## 30/11/2026 · Mejoras del Coach local y publicación web

En el Samsung SM-S906E con Android 16 se instaló la APK de depuración actualizada. Con Wi-Fi apagado y el acceso por USB a la API retirado, se forzó el cierre y se volvió a abrir. La app recuperó la sesión vigente y el archivo activo. Al preguntar de qué trataba el documento adjunto, el Coach resumió el plan de feria y citó solo el TXT. Con todas las fuentes activas, devolvió `HUERTO-47` y citó solo la guía de riego. Ante una pregunta sobre Saturno indicó que faltaba información y no mostró citas. Se restauró la red del teléfono.

En Chromium, coordinación publicó una guía y comprobó que aparecía en el índice móvil. Al retirarla dejó de aparecer en el índice y el panel conservó su estado «Activo» para el Coach en línea. Con un servidor HTTP local se verificó que una transferencia interrumpida conserva los bytes, que otro objeto descargador solicita el rango pendiente y que un SHA-256 incorrecto impide entregar el archivo al instalador. Queda por repetir en Android la descarga completa desde el proveedor público con la app recién instalada.

Pasaron 159 pruebas de backend, 46 de Vitest, 216 de Flutter y cinco integraciones contra la API local. Flutter Analyze, Ruff y TypeScript terminaron correctamente. ESLint reportó cero errores y las siete advertencias existentes de la escena de la mascota. [Ficha de Coach](tasks/F05-ai-coach-rag.md)

## 29–30/11/2026 · Coach local en Android físico

Se usó una APK de depuración aislada en un Samsung SM-S906E con Android 16 (ARM64), una guía sintética del CIE-U y un TXT propio de prueba. El descargador de la app agotó su tiempo de espera después de superar el 85 % y reinició la transferencia. Para separar la instalación de la inferencia, la APK de prueba instaló el mismo Gemma 4 desde una copia servida por USB cuyo SHA-256 coincidió con el del modelo publicado. La app indexó tres guías del CIE-U.

| Comprobación | Resultado |
|---|---|
| Guía del CIE-U | Con modo avión activo, Wi-Fi desactivado y los accesos USB a la API y al modelo retirados, el Coach respondió `HUERTO-47` y citó la guía del piloto de riego. La primera respuesta completa tardó aproximadamente 18,5 s. |
| TXT propio | En las mismas condiciones, devolvió `FERIA-83` en aproximadamente 4,2 s. Al indicar el nombre del archivo, resumió su contenido en aproximadamente 6,3 s. Ambas respuestas citaron el TXT propio. Verifiqué su ausencia en el listado de documentos y en el índice de conocimiento de la API. |
| Relevancia de las fuentes | Las respuestas correctas incluyeron fuentes adicionales que no respaldaban el dato. En consultas abiertas sobre el archivo se observó que el Coach llegó a pedir el documento de nuevo aunque aparecía entre las fuentes. |

Se restauró la red del teléfono al terminar. Los tiempos son observaciones individuales. Queda abierta la aceptación de la descarga pública y la recuperación de sesión tras cerrar la app sin red. [Ficha de Coach](tasks/F05-ai-coach-rag.md)

## 29/11/2026 · Carga de documentos administrativos de hasta 100 MiB

En el panel web compilado con Webpack, coordinación cargó un PDF sintético de 75 000 000 bytes. El archivo figuró en el listado y su descarga tuvo el mismo SHA-256 que el original. El formulario rechazó un PDF de 100 MiB más un byte y no creó una fila. FastAPI aceptó 100 MiB exactos para coordinación y devolvió HTTP 413 para el excedente y para el PDF de 75 MB enviado como emprendedor. Se usaron Chromium, una API local y una base PostgreSQL aislada. Pasaron 158 pruebas del backend y 46 de Vitest. [CU30](<../doc/CU/CU30 Gestionar Documentos/README.md>)

## 29/11/2026 · Correcciones y comprobación en Android físico

Las pruebas usaron Chromium, PostgreSQL 17 con pgvector, Ollama local y datos sintéticos. La aplicación móvil de prueba se instaló como paquete independiente en un Samsung SM-S906E con Android 16 (ARM64), conectado por USB a la API local.

| Caso | Recorrido | Resultado |
|---|---|---|
| CU26 · F02-T5 | Enviar una postulación, admitir como coordinador, copiar la contraseña temporal e iniciar sesión con ella. Recargar el detalle de admisión. | La contraseña se pudo copiar. El primer ingreso funcionó en Flutter y en el teléfono, que mostró el emprendimiento y su etapa inicial. La recarga del detalle conservó «Admitida» y retiró la contraseña de la vista. [Prueba web](../Frontend/emprendeu/e2e/auth.spec.ts). |
| CU06 · F03-T7 y F06-T6 | Consultar Camino, avances y series de sentimiento como asesor antes, durante y después de una asignación activa. | La API restringió las tres consultas a la asignación activa y mantuvo el acceso de coordinación. [Prueba de API](../Backend/EmprendeU/tests/test_wellbeing_api.py). |
| CU31 · F05-T10 | Subir archivos de 25 MiB y de 25 MiB más un byte desde el panel con la API configurada a 25 MiB. | El archivo de 25 MiB se indexó y quedó «Activo». El excedente devolvió un error de formulario y quedó fuera del listado. [Configuración web](../Frontend/emprendeu/next.config.ts). |
| CU11 · F05-T5 | Consultar el corpus por el dato sintético `MAZORCA-72`, hacer una pregunta fuera del corpus y retirar la guía. | Ollama local respondió con el dato y citó la guía. La consulta ajena al corpus y la consulta tras retirar la guía indicaron información insuficiente. El Compose de EC2 quedó preparado para descargar ambos modelos. La comprobación en la instancia de entrega sigue pendiente. [Despliegue](../doc/despliegue-aws.md). |
| F09-T8 | En el Samsung, activar modo avión, desactivar Wi-Fi, registrar un avance y marcar un compromiso. Forzar el cierre, abrir sin red y reconectar. | Ambas operaciones permanecieron en la cola local. La app volvió a mostrar el acceso. Tras iniciar sesión de nuevo, sincronizó ambas operaciones y la cola quedó vacía. La API confirmó el compromiso cumplido y un solo avance, incluso tras reenviar su referencia. Falta que el recorrido tras reabrir pueda continuar con la sesión anterior. [Ficha offline](tasks/F09-offline-sync-mobile.md). |
| CU30 · F12-T5 | Abrir el PNG sintético desde Perfil → Documentos y elegir Galería una sola vez. | Android presentó el selector y Galería abrió la imagen. [Ficha de documentos](tasks/F12-venture-documents.md). |
| CU30 · Límite en el panel administrativo | Revisar el validador de Emprendimientos → Documentos y probar cargas sintéticas directamente en la API local. | El validador web fija 10 MiB y sus cuatro pruebas pasaron. La API aceptó 10 MiB más un byte con HTTP 201 y rechazó 25 MiB más un byte con HTTP 413. La automatización con navegador se detuvo al abrir el formulario de carga. [Validador web](../Frontend/emprendeu/features/documents/schemas/documents-schemas.ts). |
| F13-T4 | Conceder permiso, enviar la app de prueba a segundo plano y generar un compromiso para la cuenta sintética. | El registro de pruebas mostró un dispositivo Android, el sistema recibió un aviso FCM en el canal `emprendeu_avisos` y la bandeja móvil mostró un aviso sin leer. Quedan las pruebas de apertura desde el aviso y de la compilación release. [Ficha push](tasks/F13-push-notifications.md). |

Pasaron **157 pruebas de backend**, **39 de Vitest**, **18 de Playwright**, **207 de Flutter** y **5 integraciones de Flutter** contra la API local. Ruff, TypeScript, la compilación web por Webpack y `flutter analyze` terminaron correctamente. ESLint mantuvo las siete advertencias de la escena de la mascota y reportó cero errores. La APK de depuración ARM64 de la prueba física se compiló antes del cambio de avatares push de Android.

## 29/11/2026 · Recorrido de admisión y seguimiento

**Base:** `main`, commit `6a8d109`. **Ambiente:** Chromium con Next.js compilado por Webpack, FastAPI local y PostgreSQL 17 con pgvector, migraciones y datos demo. Se usó la postulación sintética 9, que creó al emprendedor 12 y al emprendimiento 10 («Huerto Piloto 90943488»). La prueba de Flutter ejecutó la interfaz y los repositorios reales contra la misma API. El entorno de pruebas sustituyó el almacenamiento local, la conectividad, el selector de archivos y el servicio push. El emulador Android no completó el arranque.

| Caso | Recorrido | Resultado |
|---|---|---|
| CU04, CU05 y CU26 · F02-T1/T5 | Enviar el formulario público `/apply`. Como coordinador, abrir la postulación pendiente y confirmar «Admitir». | La postulación quedó admitida y vinculada a la cuenta y al emprendimiento con un integrante. **Bloqueo:** el detalle se actualizó a «Admitida» y desmontó el formulario antes de mostrar la contraseña temporal. Se usó la credencial devuelta por la acción web para continuar la prueba. [Detalle de admisión](../Frontend/emprendeu/features/entrepreneurs/components/admission-detail-screen.tsx) · [Acción](../Frontend/emprendeu/features/entrepreneurs/server/actions.ts#L103). |
| CU01 y CU05 · F14-T3 | Iniciar sesión en Flutter con el correo admitido y su contraseña temporal. Omitir el tutorial y volver a entrar. | Inicio mostró el saludo, el emprendimiento creado y la etapa «Preincubación». El tutorial apareció en el primer ingreso y el estado persistió en la API al omitirlo. |
| CU05 y CU12 · F02-T2/T3/T6 | Abrir «Equipo» en el panel, agregar a una emprendedora demo y modificar su rol a «Cofundador». Cambiar de «Preincubación» a «Incubación» con una observación. | El equipo conservó los dos integrantes y el rol después de recargar. También se comprobó que se puede agregar y quitar a un tercer integrante. La pantalla «Etapas» mostró ambas etapas y la observación. Flutter leyó la etapa nueva y el segundo integrante. |
| CU06–CU08 · F03-T1/T2/T4/T6 | Como administrador, activar evidencia obligatoria para el primer reto en Catálogos. Como emprendedor, intentar completarlo sin evidencia y luego adjuntar texto e imagen PNG desde el formulario de Flutter. Consultar Perfil. | Se rechazó el intento sin evidencia. Con evidencia, el reto quedó completado con el texto y el documento adjunto en PostgreSQL. El Perfil mostró **75 XP** en dos movimientos, 50 del reto y 25 de la insignia «Primer paso». |
| CU19 y CU20 · F02-T4/T7 | Registrar un avance desde Inicio y un hito desde Perfil. Marcar el hito como cumplido y abrir el historial móvil y el web. | El avance y el hito quedaron guardados y visibles en ambos historiales. En Chromium también se comprobó la observación del cambio de etapa. |
| CU24 · F02-T7 | Desde «Necesidades y dificultades» en Flutter, enviar una necesidad de rubro «Marketing digital» y prioridad alta. Abrir `/needs` como coordinador. | El reporte quedó visible en el listado móvil. En Chromium apareció una sola fila para el mismo emprendimiento, rubro y descripción, con prioridad «Alta» y estado «Abierta». PostgreSQL registró el estado `detectada`. |

El ejecutor temporal de Flutter registró errores al cerrar las primeras pruebas de recompensas y necesidades tras completar las aserciones de pantalla. Se repitió la consulta desde sesiones nuevas y ambas pruebas pasaron. Se cotejaron los resultados con PostgreSQL y el panel.

Ejecuté también las seis suites de backend relacionadas con admisión, equipo, etapas, gamificación, seguimiento y documentos, con **28 pruebas aprobadas**. En Flutter, **111 pruebas** de autenticación, gamificación, mentorías, emprendimientos y necesidades pasaron, y `flutter analyze` salió limpio. En web, **39 pruebas Vitest** pasaron y ESLint devolvió 0 errores y 7 advertencias de la escena de la mascota. La aceptación de CU26 queda pendiente hasta repetir el primer ingreso con una contraseña que coordinación pueda copiar del panel.

## 29/11/2026 · Revisión del chatbot, RAG y móvil

Se revisaron las 14 fichas sobre `main` en `6a8d109`. Las pruebas usaron una base PostgreSQL 17 con pgvector aislada, migraciones de Alembic y datos demo. Para la prueba del RAG se usaron Ollama local, `nomic-embed-text`, `llama3.2` y documentos sintéticos. La API y la web se ejecutaron en localhost. Gemini se dejó sin credenciales.

| Plataforma | Comprobación | Resultado |
|---|---|---|
| BE | `.venv/bin/pytest -qx --tb=short` | 151 pruebas aprobadas. El entorno de pruebas usa dobles para los proveedores de IA y notificaciones. [Configuración de la suite](../Backend/EmprendeU/conftest.py#L86). |
| BE | `.venv/bin/ruff check .` y `.venv/bin/ruff format --check .` | Sin problemas. 186 archivos ya formateados. |
| BE/WEB | F05-T6 y F14-T5, ayuda del asesor en Chromium a 390 px | La sugerencia para registrar una sesión devolvió la guía de Sesiones a través de la API. Se comprobó que omitir el tutorial persiste tras recargar y que se puede repetir desde la ayuda. Falta la comprobación con Gemini real. |
| BE | F05-T2/T3/T4/T9, CU11 con Ollama y pgvector | Con dos documentos activos, la pregunta sobre el código de una marca colectiva recibió el valor sintético `MAZORCA-72` y citó la guía correspondiente. Dos solicitudes equivalentes tardaron 16,29 s y 11,87 s en un Ryzen 5 5500U, con la primera carga del modelo de chat y luego con el modelo ya cargado. Una pregunta ajena al corpus recibió información insuficiente y sugerencia de mentoría en 0,63 s. Tras retirar la guía, desapareció del índice, la descarga de sus fragmentos devolvió 404 y la pregunta original recibió información insuficiente en 0,71 s. La muestra es exploratoria. Falta medir p50/p95, carga concurrente y calidad con un corpus representativo. |
| BE/TRANS | F05-T10, límite de carga CU31 | La API indexó TXT sintéticos de 11 y 25 MiB. Una carga de 25 MiB más un byte devolvió `413 payload_too_large` y quedó fuera del listado. Caddy 2.10 local, con el límite de 27 MB del despliegue, dejó pasar los casos de borde hasta la API, que devolvió 201 y 413 respectivamente. Los tamaños se completaron con espacios para comprobar el transporte. |
| WEB | F05-T10, subida desde el panel `/knowledge` | El archivo de 1 MiB quedó «Activo». Los de 11 y 25 MiB llevaron a la pantalla de error. El servidor Next.js registró `Request body exceeded 10MB for /knowledge` y `Unexpected end of form` antes de enviar la carga a la API. El límite de la server action es de 26 MB y falta alinearlo con el del Proxy de Next.js. [Configuración](../Frontend/emprendeu/next.config.ts#L21). |
| WEB | Vitest, ESLint, TypeScript y compilación | 39 pruebas Vitest pasaron en 9 archivos. ESLint terminó con 0 errores y 7 advertencias de variables sin uso en `mascot-scene.ts`. TypeScript terminó con salida 0. `next build --webpack` compiló. Turbopack falló al intentar abrir un puerto de trabajo en este entorno. |
| WEB | Playwright con Chromium, API demo y compilación Webpack | 16 de 17 casos pasaron en la primera ejecución. El clic en «Documentos» expiró porque el tutorial de primer ingreso de coordinación interceptó el clic. Tras omitir el tutorial en esa cuenta, el caso aislado pasó. Queda preparar ese estado en la propia prueba. [Caso](../Frontend/emprendeu/e2e/auth.spec.ts#L82). |
| MOB | `flutter --no-version-check analyze --no-pub` y `flutter --no-version-check test --no-pub` | Análisis limpio. 206 pruebas aprobadas, 4 integraciones opt-in omitidas en esa ejecución. Las pruebas del Coach local usan dobles de inferencia y recuperación. |
| MOB | `flutter --no-version-check test --no-pub --reporter expanded test/integration`, con `API_BASE_URL` y credenciales demo de personal | 5 pruebas aprobadas. Incluye consulta de conversaciones y un avance encolado ante un fallo de red, luego sincronizado con la API. Se usó un almacén en memoria y sincronización explícita. [Pruebas](../Frontend/app_emprendeu/test/integration/). |
| MOB | `flutter --no-version-check build apk --debug --no-pub --target-platform android-arm64` | APK generada con `libLiteRtLm.so` para ARM64. Gradle avisó que Flutter dejará de admitir la versión 9.1.1 de Android Gradle Plugin. ADB no detectó dispositivos. Falta verificar descarga de modelos, inferencia e indexación local en modo avión, persistencia tras reinicio, avisos FCM e iOS. |

La inspección del [Compose EC2](../deploy/aws-ec2/docker-compose.yml#L99) confirmó que solo descarga embeddings. El estado de [Ollama en la API](../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/llm.py#L76) comprueba el servicio, sin verificar la presencia del modelo generativo que usa el modo en línea. Esta revisión usó ambos modelos locales y no consultó la instancia EC2.

F06-T6 y F06-T7 también siguen abiertos. La [ruta de series de sentimiento](../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/router.py#L183) no aplica el alcance por asignaciones que usa el detalle de bienestar, y el correo apunta a `/wellbeing`, ruta ausente en el panel. F06-T2 sigue pendiente de conectar la clasificación del Coach local a una cola que envíe solo la clasificación al recuperar la conexión. [Ficha de bienestar](tasks/F06-sentiment-wellbeing.md).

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
