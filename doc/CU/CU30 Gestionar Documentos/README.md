# CU30 — Gestionar Documentos

| Campo | Valor |
|---|---|
| Prioridad | Media (propuesta) |
| Actor(es) | Coordinador y asesor (web); emprendedor (app) |
| Cliente | Web y app móvil |
| Fase del plan | F6 |
| **Estado** | **✅ Implementado en web y app; apertura de PNG verificada en Android** |

## Descripción

Subir, descargar y eliminar los documentos de un emprendimiento; el emprendedor solo ve los de su emprendimiento.

## Qué se hizo

- Backend: `POST /documents` (multipart), `GET /documents`, `GET /documents/{id}/download` y `DELETE /documents/{id}`, con lista blanca de extensiones, tope de tamaño y auditoría.
- Web: `/ventures/[id]/documents` (enlace «Documentos» en la lista de emprendimientos) con descarga, eliminación y subidas de hasta 100 MiB para el personal autorizado.
- Móvil: Perfil → «Documentos» (`/venture/documents`) lista los archivos del emprendimiento. Permite subir, descargar y abrir un documento, y eliminar los propios.

## Dónde está implementado

| Capa | Archivos |
|---|---|
| Backend | `Backend/EmprendeU/src/emprendeu/modules/documents/` |
| Web | `Frontend/emprendeu/features/documents/`; páginas `app/(app)/ventures/[id]/documents/` y su `route.ts` de descarga |
| Móvil | `Frontend/app_emprendeu/lib/features/documents/presentation/screens/documents_screen.dart` |
| Descarga móvil | [Fuente remota](../../../Frontend/app_emprendeu/lib/features/documents/data/datasources/documents_remote_data_source.dart) y [repositorio](../../../Frontend/app_emprendeu/lib/features/documents/data/repositories/documents_repository_impl.dart) |

## Por qué se hizo así

- Solo quien subió el archivo (o el personal con `emprendedores:modificacion`) lo elimina; la app oculta el botón en los ajenos.
- La app descarga con su cliente autenticado, guarda una copia local y usa `open_filex` para abrirla con una aplicación compatible.

## Verificación

- Backend: [subida, descarga y permisos](../../../Backend/EmprendeU/tests/test_training_documents_api.py).
- Móvil: [pruebas de descarga](../../../Frontend/app_emprendeu/test/features/documents/documents_download_test.dart) y [pruebas de pantalla](../../../Frontend/app_emprendeu/test/features/documents/documents_screen_test.dart).
- En un Samsung SM-S906E con Android 16, la app descargó la evidencia PNG desde Perfil → Documentos y la abrió en Galería. [Bitácora ODD](../../../odd/verification.md).
- Revisión del 28/11/2026 por inspección de código y pruebas. Las ejecuciones y comprobaciones pendientes están en la [bitácora ODD](../../../odd/verification.md).

## Pendiente

- Completar el recorrido en navegador y ampliar la validación móvil por plataforma, permisos y tamaño. El criterio de aceptación está en [F12-T5](../../../odd/tasks/F12-venture-documents.md).
