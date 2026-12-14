# CU31 — Gestionar Base de Conocimiento

| Campo | Valor |
|---|---|
| Prioridad | Media (propuesta) |
| Actor(es) | Coordinador, administrador |
| Cliente | Web |
| Fase del plan | F5 |
| **Estado** | **✅ Completado** |

## Descripción

La coordinación sube documentos que alimentan al Coach IA, ve su estado de procesamiento y decide cuáles se distribuyen al teléfono para uso sin conexión.

## Qué se hizo

- Backend: `GET/POST /ai/knowledge`, `POST /ai/knowledge/upload` (txt, md, pdf, docx), `DELETE /ai/knowledge/{id}` (desactiva). El documento pasa por `procesando` → `activo` o `error`.
- Web: `/knowledge` con la lista, el estado de procesamiento y los controles para publicar o retirar la descarga móvil. Las nuevas guías requieren marcar esa opción.
- Móvil: el Coach sincroniza las guías publicadas mediante la API, muestra cuándo se actualizaron y permite solicitar una nueva sincronización.

## Dónde está implementado

| Capa | Archivos |
|---|---|
| Backend | `Backend/EmprendeU/src/emprendeu/modules/ai_assistant/` (`service.py`, `chunking.py`, `extraction.py`) |
| Web | `Frontend/emprendeu/features/ai_assistant/components/knowledge-screen.tsx`, `upload-knowledge-sheet.tsx`; página `app/(app)/knowledge/page.tsx` |

## Por qué se hizo así

- Solo los documentos `activo` alimentan al Coach. El índice móvil añade el requisito `disponible_sin_conexion`. Al retirar ese permiso, la copia local se elimina en la próxima sincronización.

## Verificación

- `Backend/EmprendeU/tests/test_ai_knowledge_api.py`

## Pendiente

- Probar a mano con Ollama levantado.
