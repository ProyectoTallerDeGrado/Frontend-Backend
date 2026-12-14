# F09 · Caché y sincronización móvil

**Estado:** compromisos y avances con cola, con alcance offline pendiente

**Trazabilidad:** RF15 (pp. 106–107), RF16 (p. 108), RNF07–RNF08, RI-10, RBD05–RBD06, RD02 y RR-06. [CU20, CU22 y CU24](../../doc/CU/README.md).

## Objetivo y aceptación

El emprendedor consulta y registra las operaciones permitidas sin conexión. Los cambios se marcan como pendientes, sobreviven al reinicio y salen al recuperar conectividad. Cuando falla el envío conservan su estado. Un reintento de la misma operación produce un único registro y la interfaz permanece utilizable durante la sincronización.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F09-T1 | Hecho | MOB | Detección de conectividad y tratamiento de errores de red. [Conectividad](../../Frontend/app_emprendeu/lib/core/connectivity/). |
| F09-T2 | Hecho | MOB | Caché de compromisos y avances y cola persistente de cambios, con indicador de pendiente. [Datos locales](../../Frontend/app_emprendeu/lib/features/mentoring/data/datasources/mentoring_local_data_source.dart). |
| F09-T3 | Hecho | BE/MOB | Sincronización en `POST /mentoring/sync`; los avances usan `referencia_cliente` y los compromisos actualizan un ID existente. [Prueba API](../../Backend/EmprendeU/tests/test_mentoring_api.py) · [Repositorio móvil](../../Frontend/app_emprendeu/lib/features/mentoring/data/repositories/mentoring_repository_impl.dart). |
| F09-T4 | Hecho | MOB | Un error conserva los pendientes para reintento. [Pruebas de repositorio](../../Frontend/app_emprendeu/test/features/mentoring/data/mentoring_repository_test.dart). |
| F09-T5 | Parcial | MOB | La cola usa `shared_preferences` mediante un almacén clave-valor. Falta justificar un motor equivalente o migrar según RBD05. [Almacenamiento](../../Frontend/app_emprendeu/lib/core/storage/). |
| F09-T6 | Parcial | MOB | El controlador sincroniza de forma asíncrona al volver la conectividad en la app en ejecución. Falta verificar que la UI sigue disponible y aclarar el alcance cuando la app está suspendida o cerrada. [Controlador](../../Frontend/app_emprendeu/lib/features/mentoring/presentation/controllers/mentoring_providers.dart). |
| F09-T7 | Parcial | BE/MOB | Los avances encolados incluyen notas de la bitácora de progreso. El coach local responde sin conexión, pero su clasificación no tiene cola móvil para el endpoint de sentimiento. CU24 usa un repositorio remoto; queda por decidir si las necesidades son parte del alcance RF15. [F06-T2](F06-sentiment-wellbeing.md) · [Necesidades](../../Frontend/app_emprendeu/lib/features/needs/data/repositories/needs_repository_impl.dart). |
| F09-T8 | Parcial | TRANS | En Android físico, un avance y un compromiso se conservaron al cerrar y abrir en modo avión. Tras reconectar, la app pidió iniciar sesión otra vez y luego sincronizó ambas operaciones sin duplicar el avance. Falta continuar con la sesión previa tras reabrir. [Bitácora](../verification.md) · [Integración móvil](../../Frontend/app_emprendeu/test/integration/home_backend_test.dart). |

## Siguiente iteración

1. **F09-T5** Documentar los tipos de registros, requisitos de durabilidad y estrategia por usuario. Si se migra el almacén, cubrir una actualización con operaciones pendientes de una versión anterior.
2. **F09-T6** Probar reconexión con la app visible, suspendida y reabierta. El texto de RR-06 exige una transferencia que no bloquee la interfaz. Acordar con el CIE-U si además se exige ejecución con la app cerrada.
3. **F09-T7/F09-T8** Hacer el inventario de tipos que cubre RF15. En un dispositivo de prueba, iniciar sesión con red, cargar datos, activar modo avión, registrar un avance y cambiar un compromiso, reiniciar, reconectar y comprobar un único resultado de cada operación. Repetir ante fallo de servidor y registrar los estados antes y después.

[Resultados de verificación de esta revisión](../verification.md)
