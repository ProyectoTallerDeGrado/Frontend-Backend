# F04 · Mentorías y acompañamiento

**Estado:** flujo implementado, con recorrido integrado por registrar

**Trazabilidad:** RF05 (pp. 97–99), RF14 (p. 106). [CU09, CU10, CU15–CU18, CU22 y CU23](../../doc/CU/README.md).

## Objetivo y aceptación

Coordinación asigna un asesor habilitado. El asesor administra su disponibilidad y el emprendedor reserva cuando cumple las condiciones. Los horarios ocupados dejan de ofrecerse y las reservas simultáneas para el mismo turno producen una sola sesión. Ambas partes consultan la sesión. El personal registra lo realizado, recomendaciones y compromisos con responsable.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F04-T1 | Hecho | BE | Disponibilidad por intervalos, validación de solapes y cambios restringidos cuando existe una sesión. [Pruebas de mentoría](../../Backend/EmprendeU/tests/test_mentoring_api.py) · [Integridad](../../Backend/EmprendeU/tests/test_integrity_api.py). |
| F04-T2 | Hecho | BE | `booking-status` comunica si se habilita el agendamiento y la condición pendiente. [Servicio](../../Backend/EmprendeU/src/emprendeu/modules/mentoring/service.py). |
| F04-T3 | Hecho | BE | Reserva con asesor asignado y turno libre. Cancelar libera horario; la consulta aplica alcance y filtros. [Rutas](../../Backend/EmprendeU/src/emprendeu/modules/mentoring/router.py) · [Pruebas](../../Backend/EmprendeU/tests/test_mentoring_api.py). |
| F04-T4 | Hecho | BE | Sesiones realizadas, recomendaciones y compromisos vinculados al emprendimiento. [CU16–CU18](../../doc/CU/README.md). |
| F04-T5 | Hecho | BE/TRANS | Job periódico para recordatorios de sesiones y compromisos. [Job](../../Backend/EmprendeU/src/emprendeu/modules/mentoring/jobs.py) · [Avisos y entrega push](F13-push-notifications.md). |
| F04-T6 | Hecho | WEB | Pantallas de asignaciones, horarios, sesiones, recomendaciones y compromisos. [Mentorías web](../../Frontend/emprendeu/features/mentoring/). |
| F04-T7 | Hecho | MOB | Agendamiento, sesiones por periodo/estado y tareas del emprendedor. [Pruebas móviles](../../Frontend/app_emprendeu/test/features/mentoring/) · [Cola sin conexión](F09-offline-sync-mobile.md). |
| F04-T8 | Pendiente | TRANS | Evidencia de punta a punta con las vistas de coordinación, asesoría y emprendedor. |

## Siguiente iteración

**F04-T8** Registrar un recorrido con cuentas de prueba: asignar asesor, habilitar reserva, verificar turno ocupado, registrar sesión, emitir recomendación, asignar compromiso y consultarlo desde el móvil. Adjuntar los estados y el ID de prueba.

[Resultados de verificación de esta revisión](../verification.md)
