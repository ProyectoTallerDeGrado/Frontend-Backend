# F05 · Coach de IA y base documental RAG

**Estado:** coach en servidor y móvil implementado, con alcance documental y latencia pendientes de validación

**Trazabilidad:** RF06 (pp. 100–101), RF08 (pp. 102–103), RNF02, RI-06, RBD03–RBD04, RD03, RD07, RR-01 y RR-08. [CU11 y CU31](../../doc/CU/README.md).

## Objetivo y aceptación

El emprendedor envía texto y continúa una conversación propia. El coach recupera fragmentos autorizados de documentos activos, genera una respuesta con fuentes y avisa cuando la evidencia es insuficiente. El cliente comunica que la IA brinda orientación inicial y el flujo responde en aproximadamente 10 s bajo condiciones normales, según RNF02/RR-01.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F05-T1 | Hecho | BE | Chat, historial y verificación de pertenencia de la conversación. [Pruebas de chat](../../Backend/EmprendeU/tests/test_ai_api.py). |
| F05-T2 | Hecho | BE | Ingesta de TXT, MD, PDF y DOCX, fragmentación, embeddings pgvector y recuperación por coseno con límite. [Repositorio](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/repository.py) · [Pruebas RAG](../../Backend/EmprendeU/tests/test_ai_knowledge_api.py). |
| F05-T3 | Hecho | BE/MOB | Respuesta de información insuficiente cuando faltan fragmentos y aviso de orientación complementaria en el coach móvil. [Servicio](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/service.py) · [UI y pruebas](../../Frontend/app_emprendeu/test/features/ai_assistant/). |
| F05-T4 | Parcial | BE/TRANS | RAG e índice descargable usan el corpus institucional activo con permisos de módulo. La búsqueda carece de permisos por documento. [Rutas e índice](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/router.py). |
| F05-T5 | Hecho | BE | Ollama proporciona embeddings e inferencia del coach. Si falla, la API devuelve error y revierte el turno. [Ollama](../../Backend/EmprendeU/src/emprendeu/modules/ai_assistant/llm.py) · [Pruebas de caída](../../Backend/EmprendeU/tests/test_ai_knowledge_api.py). |
| F05-T6 | Hecho | BE/WEB | Ayuda del panel mediante `/ai/help`, con Gemini y respaldo por guía de uso. [Ayuda y tutorial](../../doc/chatbot-y-tutorial.md) · [F14](F14-landing-onboarding.md). |
| F05-T7 | Hecho | WEB | Administra documentos, revisa procesamiento y consulta brechas de información agrupadas. [Base de conocimiento web](../../Frontend/emprendeu/features/ai_assistant/) · [CU31](<../../doc/CU/CU31 Gestionar Base de Conocimiento/README.md>). |
| F05-T8 | Hecho | MOB | Chat con fuentes, modelo e índice descargables y RAG local que permite incorporar archivos propios. [Coach local](../../Frontend/app_emprendeu/lib/features/ai_assistant/) · [Pruebas](../../Frontend/app_emprendeu/test/features/ai_assistant/). |
| F05-T9 | Pendiente | TRANS | Medir el tiempo completo del chat conectado y el modo local. |
| F05-T10 | Parcial | BE/WEB/TRANS | La copia de trabajo eleva el límite de carga a 25 MiB en la API y alinea el formulario, Next.js y Caddy. La prueba de API cubre el rechazo por encima del límite. Falta ejecutar el caso en PostgreSQL y comprobar el paso por el proxy. [API](../../Backend/EmprendeU/src/emprendeu/core/config.py) · [Formulario](../../Frontend/emprendeu/features/ai_assistant/schemas/ai-schemas.ts) · [Next.js](../../Frontend/emprendeu/next.config.ts) · [Caddy](../../deploy/aws-ec2/Caddyfile). |

## Siguiente iteración

- **F05-T4** Confirmar quién puede consultar cada documento cargado. Si el corpus es común, documentar su política de publicación y probar que contenido inactivo no aparece en búsquedas ni descargables. Si se admiten documentos restringidos, cubrir búsqueda, citas y descarga con la misma decisión de autorización.
- **F05-T9** Medir inicio–respuesta completa con preguntas representativas, conjunto documental, modelo y hardware registrados. Informar p50/p95, errores y casos en frío. Comparar el flujo conectado con los 10 s del PDF y registrar el móvil local por separado.
- **F05-T10** Probar un archivo permitido que supere el límite anterior, uno en el límite y otro por encima. Confirmar que los dos primeros se procesan y que el archivo que excede el límite recibe un error claro sin dejar un documento incompleto. Registrar el resultado desde el panel y la API.

[Resultados de verificación de esta revisión](../verification.md)
