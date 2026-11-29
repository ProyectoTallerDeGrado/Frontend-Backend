# Organic Drive Development · EmprendeU

El seguimiento ODD registra el desarrollo de EmprendeU por funcionalidad. Entra al [índice de tareas](tasks/INDEX.md) para ver el estado y elegir el próximo trabajo. Consulta la [trazabilidad](traceability.md) para ubicar cada requisito o caso de uso y la [bitácora de verificación](verification.md) para consultar los resultados por fecha.

El `doc/Grupo 4 Taller.pdf` (copia de trabajo del grupo) describe el Proceso Unificado (cap. 1, pp. 27–34). Aquí el ODD se usa como bitácora de trabajo del repositorio. Cada ficha relaciona el requisito, el análisis, lo construido y la prueba de aceptación. Los ID `F01`–`F14` son identificadores de este backlog. El PDF, el plan de finalización y la hoja de ruta del backend tienen sus propias numeraciones.

| Flujo del PDF | Registro en el ODD |
|---|---|
| Captura de requisitos | ID del requisito, caso de uso y criterio de aceptación. |
| Análisis | Actor, alcance del flujo, reglas y dependencias entre fichas. |
| Diseño | Decisión sobre datos, interfaz o arquitectura y su referencia en el proyecto. |
| Implementación | Tareas por plataforma, estado y enlace al código. |
| Pruebas | Caso, resultado de ejecución y trabajo que queda abierto. |

## Cómo continuar una iteración

1. Elegir una tarea del [índice](tasks/INDEX.md). Registrar el requisito o CU, el actor, el resultado esperado, las dependencias y el alcance acordado.
2. Escribir el criterio en forma comprobable. Para un cambio de código, aplicar RED → GREEN → REFACTOR cuando corresponda: reproducir el caso con una prueba, implementar hasta que pase y volver a ejecutarla tras la mejora. Para una medición o validación institucional, identificar ambiente, procedimiento y evidencia esperada.
3. Actualizar la ficha con los archivos y el caso de prueba. El criterio se cierra al registrar el resultado de ejecución. Usar el [formato de evidencia](verification.md#formato-para-la-siguiente-entrada) con la referencia del commit, rama o revisión.
4. Actualizar el índice y la matriz al cambiar alcance o estado. Conservar tareas resueltas y entradas previas para que el equipo pueda reconstruir qué se entregó y cómo se comprobó.

## Estados

| Estado | Significado |
|---|---|
| Hecho | El entregable está implementado y tiene una referencia inspeccionable. La bitácora indica si se verificó por ejecución. |
| Parcial | Existe trabajo relacionado y queda un criterio, una decisión o una comprobación específica. |
| Pendiente | Falta la actividad de implementación, validación o medición registrada en la ficha. |

**Plataformas:** BE para backend, WEB para el portal y panel, MOB para Flutter y TRANS para pruebas, coordinación o infraestructura.
