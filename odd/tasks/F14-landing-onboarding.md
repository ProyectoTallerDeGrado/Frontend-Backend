# F14 · Página pública y primer ingreso

**Estado:** portada y tutoriales implementados, con aceptación parcial en Chromium.

**Origen:** ampliación de experiencia de usuario. Apoya la entrada a [CU01 y CU26](../../doc/CU/README.md) y aporta evidencia a RNF05–RNF06/RI-02 del cap. 4.

## Objetivo y aceptación

La página pública permite conocer EmprendeU e iniciar sesión o abrir la postulación. En el primer ingreso, el tutorial guía hacia las áreas disponibles para el actor; el usuario puede omitirlo y continuar. En móvil, el recorrido presenta las cinco pestañas principales.

## Tareas y evidencia

| ID | Estado | Plataforma | Resultado y referencia |
|---|---|---|---|
| F14-T1 | Hecho | WEB | Página pública con enlaces a acceso y postulación, secciones del producto y adaptación a pantallas pequeñas. [Página](<../../Frontend/emprendeu/app/(public)/page.tsx>) · [Feature](../../Frontend/emprendeu/features/landing/). |
| F14-T2 | Hecho | WEB | Tutorial del panel con pasos según permisos y botón para reiniciarlo. [Componentes y prueba](../../Frontend/emprendeu/features/auth/components/tour/) · [Guía](../../doc/chatbot-y-tutorial.md). |
| F14-T3 | Hecho | MOB | Tour inicial guiado por pestañas; la app sincroniza el estado de visto con el perfil y ofrece reiniciarlo desde la cuenta. [Componentes](../../Frontend/app_emprendeu/lib/features/auth/presentation/tour/) · [Prueba](../../Frontend/app_emprendeu/test/features/auth/presentation/guided_tour_test.dart). |
| F14-T4 | Parcial | WEB | Pasaron las 6 pruebas de portada en Chromium, incluido movimiento reducido, menú a 360 px, directorio y calendario con apertura del registro a feria. Falta revisar rendimiento y el render de la mascota 3D. [Portada](../../Frontend/emprendeu/features/landing/components/landing-view.tsx) · [Pruebas](../../Frontend/emprendeu/e2e/landing.spec.ts). |
| F14-T5 | Parcial | WEB/MOB | Se verificó en Chromium a 390 px que el asesor puede omitir el tutorial, que la decisión persiste y que lo puede reiniciar desde el chat. El recorrido E2E de Documentos requiere gestionar el tutorial inicial de la cuenta de coordinación. Falta completar recorridos por rol y en teléfono. [E2E del panel](../../Frontend/emprendeu/e2e/auth.spec.ts#L82) · [Bitácora](../verification.md). |

## Siguiente iteración

**F14-T4/T5** Verificar entrada a acceso y postulación desde escritorio y celular, navegación por teclado, preferencia de movimiento reducido y experiencia con el recurso 3D. Registrar el tutorial de primer ingreso web por rol y el de las cinco pestañas en móvil. Consolidar ese resultado con F10-T8 y F10-T11.

[Resultados de verificación de esta revisión](../verification.md)
