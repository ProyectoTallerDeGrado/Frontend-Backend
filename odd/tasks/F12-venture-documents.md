# F12 · Documentos del emprendimiento

**Estado:** listado, subida, descarga y eliminación implementados. Apertura de una imagen verificada en Android físico.

**Origen:** [plan de finalización](<../../doc/Plan de finalización EmprendeU para el agente.pdf>) y [CU30](<../../doc/CU/CU30 Gestionar Documentos/README.md>). Apoya la evidencia de [hitos (F02)](F02-entrepreneurs-ventures.md) y [retos (F03)](F03-gamification.md).

## Objetivo y aceptación

El equipo autorizado lista y abre documentos de su emprendimiento. La API valida pertenencia, tipo y tamaño; la subida permite adjuntar evidencia al hito correspondiente. El autor o personal con permiso puede eliminar el archivo. La descarga conserva el contenido y el cliente móvil permite abrirlo.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F12-T1 | Hecho | BE | Listado, multipart, descarga autenticada y eliminación con auditoría. [API](../../Backend/EmprendeU/src/emprendeu/modules/documents/router.py) · [Pruebas](../../Backend/EmprendeU/tests/test_training_documents_api.py). |
| F12-T2 | Hecho | WEB | Pantalla del emprendimiento con subida de hasta 100 MiB, descarga y eliminación según permisos. Se verificó con un PDF sintético de 75 MB. [Documentos web](../../Frontend/emprendeu/features/documents/) · [Bitácora](../verification.md). |
| F12-T3 | Hecho | MOB | Lista, sube y elimina según permisos; descarga por Dio, guarda una copia local y ofrece apertura con una app compatible. [Repositorio](../../Frontend/app_emprendeu/lib/features/documents/data/repositories/documents_repository_impl.dart) · [Prueba de descarga](../../Frontend/app_emprendeu/test/features/documents/documents_download_test.dart). |
| F12-T4 | Hecho | BE/MOB | Vincula evidencia al hito o reto del propio emprendimiento según la regla aplicable. [Hito con evidencia](../../Backend/EmprendeU/tests/test_entrepreneurs_api.py) · [Reto con evidencia](../../Backend/EmprendeU/tests/test_gamification_api.py). |
| F12-T5 | Parcial | TRANS | En el Samsung SM-S906E, Perfil → Documentos descargó un PNG de prueba y lo abrió en Galería. Falta completar la matriz de este recorrido por plataforma, actor y tamaño. [Bitácora](../verification.md). |

## Siguiente iteración

**F12-T5** Probar con cuentas de dos emprendimientos, un documento permitido y uno rechazado. Registrar subida, listado, descarga, apertura y eliminación por actor autorizado, y comprobar el rechazo de acceso desde el otro emprendimiento. La copia de trabajo da dos minutos a la descarga móvil. Incluir un archivo grande y una conexión móvil representativa al verificar ese cambio.

La revisión del 28/11/2026 actualiza el estado anterior de CU30. El código y las pruebas ya incluyen la descarga móvil.

[Resultados de verificación de esta revisión](../verification.md)
