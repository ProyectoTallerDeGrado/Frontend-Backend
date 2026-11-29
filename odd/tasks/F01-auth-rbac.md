# F01 · Autenticación, roles y permisos

**Estado:** operativo en código, con controles de infraestructura por verificar

**Trazabilidad:** RF01 (pp. 95–96), RNF09–RNF10, RI-09, RBD11–RBD12. [CU01–CU03](../../doc/CU/README.md).

## Objetivo y aceptación

Administrador, coordinador, asesor y emprendedor entran con credenciales válidas. El servidor aplica los permisos en cada operación y el cliente muestra las opciones del actor. Una sesión cerrada deja de estar disponible en ese cliente. Criterio de prueba: credenciales inválidas devuelven 401, una acción fuera de permisos devuelve 403 y otro emprendimiento queda fuera del alcance del emprendedor.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F01-T1 | Hecho | BE | Login con JWT, hash Argon2 y límite de intentos. [Seguridad](../../Backend/EmprendeU/src/emprendeu/core/security.py) · [Auth API](../../Backend/EmprendeU/tests/test_auth_api.py). |
| F01-T2 | Hecho | BE | Roles de sistema, CRUD de roles y permisos por módulo/acción. [Permisos](../../Backend/EmprendeU/src/emprendeu/modules/users/permissions.py) · [Administración](../../Backend/EmprendeU/tests/test_users_admin_api.py). |
| F01-T3 | Hecho | BE | Validaciones de rol y pertenencia en rutas y servicios. La validación de alcance se completa por recurso con F03-T7 y F06-T6. [Equipos y acceso](../../Backend/EmprendeU/tests/test_venture_members_api.py). |
| F01-T4 | Hecho | WEB | Sesión con cookie HTTP-only, protección de rutas y navegación por permisos. [Auth](../../Frontend/emprendeu/features/auth/) · [E2E de login](../../Frontend/emprendeu/e2e/auth.spec.ts). |
| F01-T5 | Hecho | MOB | Token en almacén seguro y limpieza de estado local en el cierre de sesión. [Auth](../../Frontend/app_emprendeu/lib/features/auth/) · [Pruebas de pantalla](../../Frontend/app_emprendeu/test/features/auth/presentation/auth_screens_test.dart). |
| F01-T6 | Hecho | BE/WEB/MOB | Recuperación por código de seis dígitos y cambio de clave con invalidación de los tokens previos. [Pruebas de auth](../../Backend/EmprendeU/tests/test_auth_api.py). |
| F01-T7 | Hecho | BE | Consulta y exportación CSV de auditoría para personal autorizado. [Auditoría](../../Backend/EmprendeU/src/emprendeu/modules/audit/) · [Pruebas](../../Backend/EmprendeU/tests/test_audit_ventures_api.py). |
| F01-T8 | Parcial | BE/TRANS | RBD11. Hay control en la aplicación. Falta registrar roles y privilegios efectivos de PostgreSQL y validar qué nivel de control requiere el CIE-U. |
| F01-T9 | Parcial | TRANS | HTTPS configurado en Caddy y comprobaciones externas en el despliegue. Falta registrar evidencia del dominio y la versión móvil que se entregará. [Caddy](../../deploy/aws-ec2/Caddyfile) · [Despliegue](../../.github/workflows/deploy.yml). |

## Siguiente iteración

- **F01-T8** Inventariar roles, grants y accesos a tablas. Acordar si el requisito necesita aislamiento por fila. Cerrar con la decisión y evidencia de que un rol no autorizado carece del acceso evaluado.
- **F01-T9** Registrar fecha, ambiente, versión, certificado y redirección HTTP → HTTPS para la web y la API. Confirmar que el binario móvil de entrega consulta el dominio HTTPS y documentar la respuesta de salud.

[Resultados de verificación de esta revisión](../verification.md)
