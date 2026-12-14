# F03 · Camino gamificado, XP e insignias

**Estado:** camino y recompensas implementados, con alcance del asesor por validar

**Trazabilidad:** RF03 (pp. 96–97), RF04 (p. 97). [CU06–CU08](../../doc/CU/README.md).

## Objetivo y aceptación

Camino muestra la etapa vigente, los pasos completados y pendientes y el criterio de cada reto. El XP se actualiza al completar un reto válido. Un segundo intento conserva el total y las insignias obtenidas se muestran en Perfil. Coordinación y asesoría consultan el progreso autorizado.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F03-T1 | Hecho | BE | Retos ordenados, niveles, movimientos de XP e insignias; prueba de recompensa única. [API de gamificación](../../Backend/EmprendeU/tests/test_gamification_api.py). |
| F03-T2 | Hecho | BE | Completar reto valida criterios y el documento del emprendimiento cuando se requiere evidencia. [Servicio](../../Backend/EmprendeU/src/emprendeu/modules/gamification/service.py). |
| F03-T3 | Hecho | BE/WEB | Administración de retos, puntos y criterios de insignias con permisos. [API](../../Backend/EmprendeU/src/emprendeu/modules/gamification/router.py) · [Panel](../../Frontend/emprendeu/features/gamification/). |
| F03-T4 | Hecho | MOB | Camino, celebración, XP e insignias en Perfil. [Pruebas de pantalla](../../Frontend/app_emprendeu/test/features/gamification/). |
| F03-T5 | Hecho | WEB | Vista de progreso e historial para personal con permiso. [CU06](<../../doc/CU/CU06 Visualizar Progreso Gamificado/README.md>). |
| F03-T6 | Hecho | MOB | Evidencia de reto y de hito vinculada al emprendimiento. [Documentos (F12)](F12-venture-documents.md). |
| F03-T7 | Hecho | BE/WEB | El asesor requiere una asignación activa para consultar el Camino o los avances del emprendimiento. La web muestra «Sin acceso» en Progreso cuando la API devuelve 403. La prueba cubre asignación vigente y finalizada. [Prueba de alcance](../../Backend/EmprendeU/tests/test_wellbeing_api.py). |
| F03-T8 | Pendiente | MOB/WEB | Confirmar con el CIE-U cómo se representa el «Camino Verde y Azul» del RF03 en el Camino actual. |

## Siguiente iteración

**F03-T8** Registrar la equivalencia entre etapas y pantallas o acordar el ajuste visual.

[Resultados de verificación de esta revisión](../verification.md)
