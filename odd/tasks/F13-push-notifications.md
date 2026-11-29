# F13 · Avisos del programa y notificaciones push

**Estado:** bandeja y transporte implementados, con entrega FCM por verificar

**Origen:** ampliación del proyecto documentada en [notificaciones push](../../doc/notificaciones-push.md). Relacionado con [mentorías](F04-mentoring.md), [alertas del personal](F07-retention-alerts.md) y [capacitaciones](F11-training.md).

## Objetivo y aceptación

El emprendedor recibe avisos de cambios del programa y accede a ellos desde la bandeja. Al tocar un aviso, la app abre una ruta autorizada y cambia su estado de lectura. El push depende de la configuración FCM. Una sesión revertida queda sin aviso y los recordatorios programados se envían una vez por destinatario y evento.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F13-T1 | Hecho | BE | Bandeja, conteo de no leídos, lectura y registro/reasignación de dispositivos por usuario. [Rutas](../../Backend/EmprendeU/src/emprendeu/modules/notifications/router.py). |
| F13-T2 | Hecho | BE | Avisos de mentoría, compromisos, recomendaciones, etapa, capacitación e insignia. Despacho posterior al commit y deduplicación de recordatorios. [Pruebas](../../Backend/EmprendeU/tests/test_notifications_api.py). |
| F13-T3 | Hecho | MOB | Campana, bandeja, navegación segura, registro y limpieza del token. [App](../../Frontend/app_emprendeu/lib/features/notifications/) · [Pruebas](../../Frontend/app_emprendeu/test/features/notifications/notifications_test.dart). |
| F13-T4 | Parcial | TRANS/MOB | Configuración Android y cliente FCM disponibles. La copia de trabajo incorpora registro del token de prueba en depuración. Queda comprobar entrega real, registro en release y ausencia del token en los logs de esa compilación. [Configuración](../../doc/notificaciones-push.md) · [Cliente FCM](../../Frontend/app_emprendeu/lib/features/notifications/data/datasources/firebase_push_messaging.dart). |
| F13-T5 | Pendiente | TRANS/MOB | Configuración APNs/Firebase y aceptación iOS en dispositivo. Depende de F10-T5. |

## Siguiente iteración

**F13-T4/T5** Con un proyecto de prueba, comprobar permisos concedidos y denegados, aviso con la app visible y en segundo plano, apertura desde el push, lectura en bandeja y eliminación del token al salir. Registrar plataforma, estado de la app y resultado. La guía conserva la evidencia histórica del APK y de los tests con emisores de prueba.

[Resultados de verificación de esta revisión](../verification.md)
