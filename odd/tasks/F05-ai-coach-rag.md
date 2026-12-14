# F05 · Coach de IA y base documental RAG

**Estado:** RAG verificado con Ollama local. El panel acepta archivos de 25 MiB y EC2 tiene configurada la descarga de ambos modelos. Falta comprobar el modo en línea en la instancia de entrega.

**Trazabilidad:** RF06 (pp. 100–101), RF08 (pp. 102–103), RNF02, RI-06, RBD03–RBD04, RD03, RD07, RR-01 y RR-08. [CU11 y CU31](../../doc/CU/README.md).

## Objetivo y aceptación

El emprendedor envía texto y continúa una conversación propia. El coach recupera fragmentos autorizados de documentos activos, genera una respuesta con fuentes y avisa cuando la evidencia es insuficiente. El cliente comunica que la IA brinda orientación inicial y el flujo responde en aproximadamente 10 s bajo condiciones normales, según RNF02/RR-01.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F05-T1 | Hecho | BE | Chat, historial y verificación de pertenencia de la conversación. [Pruebas de chat](../../Backend/EmprendeU/tests/test_ai_api.py). |
| F05-T2 | Hecho | BE | Ingesta de TXT, MD, PDF y DOCX, fragmentación, embeddings pgvector y recuperación por coseno con límite. [Repositorio](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/repository.py) · [Pruebas RAG](../../Backend/EmprendeU/tests/test_ai_knowledge_api.py). |
| F05-T3 | Hecho | BE/MOB | Respuesta de información insuficiente cuando faltan fragmentos y aviso de orientación complementaria en el coach móvil. [Servicio](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/service.py) · [UI y pruebas](../../Frontend/app_emprendeu/test/features/ai_assistant/). |
| F05-T4 | Parcial | BE/TRANS | El panel permite publicar y retirar cada guía para uso sin conexión. Chromium verificó el cambio en el índice móvil y la API bloquea la descarga directa de guías sin publicar. Las guías anteriores conservaron la disponibilidad que ya tenían. Falta revisar con el CIE-U el catálogo que se distribuirá. [Rutas e índice](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/router.py) · [Sincronización local](../../Frontend/app_emprendeu/lib/features/ai_assistant/data/repositories/local_knowledge_repository_impl.dart). |
| F05-T5 | Parcial | BE/MOB/TRANS | Se mantiene el Coach en línea. El Compose de EC2 provisiona `nomic-embed-text` y `llama3.2` por defecto, con selección por entorno. El script de despliegue espera el resultado de la descarga. El recorrido local generó respuestas con fuentes. Falta comprobar el modo en línea en la instancia de entrega. [Compose EC2](../../deploy/aws-ec2/docker-compose.yml#L101) · [Despliegue](../../deploy/aws-ec2/deploy.sh). |
| F05-T6 | Hecho | BE/WEB | Chromium y la API verificaron la respuesta de la guía de uso. La suite cubre Gemini mediante un doble, incluida la caída del proveedor y el cupo. La llamada a Gemini con credenciales reales queda pendiente. [Ayuda y tutorial](../../doc/chatbot-y-tutorial.md) · [Pruebas de API](../../Backend/EmprendeU/tests/test_help_api.py). |
| F05-T7 | Hecho | WEB | Administra documentos, revisa procesamiento y consulta brechas de información agrupadas. [Base de conocimiento web](../../Frontend/emprendeu/features/ai_assistant/) · [CU31](<../../doc/CU/CU31 Gestionar Base de Conocimiento/README.md>). |
| F05-T8 | Parcial | MOB | En Android 16, la APK recuperó la sesión vigente y el archivo activo tras reabrir en modo avión. El Coach citó únicamente la guía o el TXT usado e informó cuando faltó evidencia. La reanudación por HTTP Range y el SHA-256 pasaron con un servidor de prueba. Falta repetir la descarga completa desde el proveedor público en un Android con la app recién instalada. [Bitácora](../verification.md) · [Coach local](../../Frontend/app_emprendeu/lib/features/ai_assistant/). |
| F05-T9 | Parcial | TRANS | En localhost, dos respuestas con fuentes tardaron 16,29 s y 11,87 s. En Android físico se observaron 18,5 s en frío y 4,2 y 6,3 s con el motor cargado. El Coach citó fuentes adicionales ajenas a las consultas. Falta medir p50/p95 y relevancia con un corpus representativo, además de validar concurrencia y el entorno de entrega. [Mediciones](../verification.md). |
| F05-T10 | Hecho | BE/WEB/TRANS | El transporte web deja margen para el formulario. Chromium verificó que la Base de conocimiento indexa 25 MiB y rechaza 25 MiB más un byte sin crear un registro. También existe evidencia del límite de la API y Caddy local. [Next.js](../../Frontend/emprendeu/next.config.ts#L21) · [Bitácora](../verification.md). |

## Siguiente iteración

- **F05-T5** Comprobar el primer despliegue con ambos modelos y una consulta real desde el Coach en línea.
- **F05-T4** Definir qué guías son descargables por cualquier usuario habilitado y cuándo debe dejar de usarse una copia offline retirada. Si se admiten documentos restringidos, aplicar la misma regla en búsqueda, citas y descarga.
- **F05-T8/T9** Repetir la descarga pública en Android desde una instalación limpia, inducir un corte y comprobar que continúa desde el último byte. Medir tiempo de respuesta y relevancia de las citas con preguntas representativas.

[Resultados de verificación de esta revisión](../verification.md)
