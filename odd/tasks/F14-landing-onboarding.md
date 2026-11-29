# F14 · Página pública y primer ingreso

**Estado:** página pública y tutoriales implementados, con cambios visuales locales en revisión

**Origen:** ampliación de experiencia de usuario. Apoya la entrada a [CU01 y CU26](../../doc/CU/README.md) y aporta evidencia a RNF05–RNF06/RI-02 del cap. 4.

## Objetivo y aceptación

La página pública permite conocer EmprendeU e iniciar sesión o abrir la postulación. En el primer ingreso, el tutorial guía hacia las áreas disponibles para el actor; el usuario puede omitirlo y continuar. En móvil, el recorrido presenta las cinco pestañas principales.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F14-T1 | Hecho | WEB | Página pública con enlaces a acceso y postulación, secciones del producto y adaptación a pantallas pequeñas. [Página](<../../Frontend/emprendeu/app/(public)/page.tsx>) · [Feature](../../Frontend/emprendeu/features/landing/). |
| F14-T2 | Hecho | WEB | Tutorial del panel con pasos según permisos y botón para reiniciarlo. [Componentes y prueba](../../Frontend/emprendeu/features/auth/components/tour/) · [Guía](../../doc/chatbot-y-tutorial.md). |
| F14-T3 | Hecho | MOB | Tour inicial guiado por pestañas; la app sincroniza el estado de visto con el perfil y ofrece reiniciarlo desde la cuenta. [Componentes](../../Frontend/app_emprendeu/lib/features/auth/presentation/tour/) · [Prueba](../../Frontend/app_emprendeu/test/features/auth/presentation/guided_tour_test.dart). |
| F14-T4 | Parcial | WEB | La copia de trabajo contiene cambios visuales de la portada y de la mascota 3D. Falta revisar rendimiento, interacción y estados de render. [Portada](../../Frontend/emprendeu/features/landing/components/landing-view.tsx). |
| F14-T5 | Pendiente | WEB/MOB | Registrar recorrido de acceso y onboarding por rol y dispositivo, incluidas rutas de omitir y repetir donde están disponibles. [E2E de portada](../../Frontend/emprendeu/e2e/landing.spec.ts). |

## Siguiente iteración

**F14-T4/T5** Verificar entrada a acceso y postulación desde escritorio y celular, navegación por teclado, preferencia de movimiento reducido y experiencia con el recurso 3D. Registrar el tutorial de primer ingreso web por rol y el de las cinco pestañas en móvil. Consolidar ese resultado con F10-T8 y F10-T11.

[Resultados de verificación de esta revisión](../verification.md)
