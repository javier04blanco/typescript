# Arquitectura del Módulo 2 — FS FUTBOL SOCCER

Documentación de las decisiones de diseño del modelo de datos y el servicio genérico de acceso a datos.

---

## Modelo de datos

### ¿Por qué `interface` para `Evento` y `Participante`?

Se eligió `interface` para las entidades principales del dominio porque representan contratos estructurales de objetos. Una `interface` en TypeScript está diseñada exactamente para este propósito: definir la forma que debe tener un objeto.

```typescript
export interface Evento {
    readonly id: EventoId;
    titulo: string;
    formato: FormatoPartido;
    // ...
}
```

El uso de `readonly` en el campo `id` garantiza que el identificador de un evento nunca puede modificarse tras su creación, lo cual refleja la realidad del dominio — un evento no cambia de identidad.

### ¿Por qué `type` para `FormatoPartido` y los tipos de utilidad?

Se eligió `type` para `FormatoPartido` porque es una unión de literales, no un objeto:

```typescript
export type FormatoPartido = 'Fútbol 11' | 'Fútbol 7' | 'Fútbol 5';
```

Los `type` son la herramienta correcta para uniones, primitivos y transformaciones. Las `interface` no pueden expresar este concepto.

**Regla aplicada:** `interface` para objetos y jerarquías; `type` para lógica funcional, uniones y primitivos.

---

## Unión Discriminada — `EstadoEvento`

### Problema que resuelve

Sin una unión discriminada, modelar los tres estados de un evento requeriría propiedades opcionales ambiguas:

```typescript
// ❌ Mal — propiedades opcionales ambiguas
interface EstadoEvento {
    plazasRestantes?: number;  // ¿Cuándo existe?
    listaEspera?: number;      // ¿Cuándo existe?
    fechaFinalizacion?: Date;  // ¿Cuándo existe?
}
```

### Solución aplicada

Se separaron los tres estados reales en interfaces independientes con una propiedad discriminante `tipo`:

```typescript
export interface EventoDisponible {
    tipo: 'DISPONIBLE';
    evento: Evento;
    plazasRestantes: number;    // Solo existe en este estado
}

export interface EventoCompleto {
    tipo: 'COMPLETO';
    evento: Evento;
    listaEspera: number;        // Solo existe en este estado
}

export interface EventoFinalizado {
    tipo: 'FINALIZADO';
    evento: Evento;
    totalParticipantes: number; // Solo existe en este estado
    fechaFinalizacion: Date;    // Solo existe en este estado
}

export type EstadoEvento = EventoDisponible | EventoCompleto | EventoFinalizado;
```

TypeScript usa `tipo` como discriminante — dentro de cada rama del `switch` sabe exactamente qué propiedades existen, sin necesidad de comprobaciones adicionales.

---

## Tipos de utilidad aplicados al dominio

### `Record<FormatoPartido, number>` — MAX_PARTICIPANTES

```typescript
export const MAX_PARTICIPANTES: Record<FormatoPartido, number> = {
    'Fútbol 11': 22,
    'Fútbol 7': 14,
    'Fútbol 5': 10
};
```

`Record` garantiza que el objeto tiene exactamente las tres claves del tipo `FormatoPartido` — ni más ni menos. Si se añade un nuevo formato al tipo, TypeScript obliga a añadir su entrada en el diccionario.

### `Omit` — `CrearEventoInput`

```typescript
export type CrearEventoInput = Omit<Evento,
    'id' | 'participantes' | 'maxParticipantes' | 'completado' | 'creadoEn'
>;
```

Al crear un evento, el usuario no debe proporcionar campos que genera el sistema automáticamente. `Omit` construye un tipo nuevo eliminando esos campos sin necesidad de redefinir la interfaz completa.

### `Partial` — `ActualizarEventoInput`

```typescript
export type ActualizarEventoInput = Partial<Omit<Evento,
    'id' | 'creadoEn' | 'participantes'
>>;
```

Para actualizar un evento (operación PATCH), el usuario solo envía los campos que quiere cambiar. `Partial` hace todos los campos opcionales, reflejando exactamente la semántica de una actualización parcial.

### `Pick` — `EventoResumen`

```typescript
export type EventoResumen = Pick<Evento,
    'id' | 'titulo' | 'formato' | 'fechaISO' | 'completado'
>;
```

Para listados o vistas ligeras no es necesario cargar todos los datos de un evento. `Pick` extrae solo los campos necesarios, reduciendo el payload de red y mejorando el rendimiento.

---

## Servicio genérico — `RespuestaAPI<T>` y `obtenerRecurso<T>`

### ¿Por qué genéricos?

Sin genéricos, necesitaríamos una función por cada tipo de recurso:

```typescript
// ❌ Sin genéricos — código repetitivo
async function obtenerEventos(): Promise<RespuestaAPI<Evento[]>> { ... }
async function obtenerParticipantes(): Promise<RespuestaAPI<Participante[]>> { ... }
```

Con genéricos, una sola función cubre todos los casos:

```typescript
// ✅ Con genéricos — reutilizable y tipado
async function obtenerRecurso<T>(endpoint: string): Promise<RespuestaAPI<T>> { ... }

// Uso con tipos concretos
const eventos = await obtenerRecurso<Evento[]>('/eventos');
const evento  = await obtenerRecurso<Evento>('/eventos/123');
```

El tipo `T` se resuelve en el momento de la llamada — TypeScript infiere el tipo exacto del resultado sin perder seguridad.

### `RespuestaAPI<T>` — envoltorio estándar

```typescript
export interface RespuestaAPI<T> {
    codigoEstado: number;
    exito: boolean;
    datos: T;
    errores?: string[];
}
```

Este patrón es el estándar de la industria para APIs REST. Envuelve cualquier tipo de dato en una estructura consistente que incluye el código HTTP, el estado de éxito y los posibles errores. El frontend siempre recibe la misma forma de respuesta independientemente del recurso solicitado.

---

## Exhaustiveness Checking con `never`

La función `generarReporte` aplica el patrón de análisis exhaustivo:

```typescript
export function generarReporte(estado: EstadoEvento): string {
    switch (estado.tipo) {
        case 'DISPONIBLE': return `...`;
        case 'COMPLETO':   return `...`;
        case 'FINALIZADO': return `...`;
        default:
            const comprobacionExhaustiva: never = estado;
            throw new Error(`Estado no manejado: ${JSON.stringify(comprobacionExhaustiva)}`);
    }
}
```

Si en el futuro se añade un nuevo estado a `EstadoEvento` (por ejemplo `'CANCELADO'`), TypeScript lanzará un error de compilación en el bloque `default` porque el nuevo estado no es asignable a `never`. Esto garantiza que ningún estado quede sin manejar — el compilador actúa como una red de seguridad automática.

---

## Ventajas frente a JavaScript puro

| Problema en JavaScript | Solución en TypeScript |
|---|---|
| Acceder a `plazasRestantes` en un evento finalizado | Unión Discriminada — TypeScript lo impide en compilación |
| Olvidar manejar un nuevo estado | Exhaustiveness checking con `never` |
| Crear un evento sin los campos obligatorios | `CrearEventoInput` con `Omit` |
| Respuestas de API sin tipo | `RespuestaAPI<T>` genérico |
| Cambiar el ID de un evento por error | `readonly id` en la interfaz |
| Añadir un nuevo formato sin actualizar el diccionario | `Record<FormatoPartido, number>` obliga a completarlo |
