// ── IDs semánticos ────────────────────────────────────────────────
export type EventoId = string;
export type ParticipanteId = string;

// ── Formato del partido ───────────────────────────────────────────
export type FormatoPartido = 'Fútbol 11' | 'Fútbol 7' | 'Fútbol 5';

// ── Máximo de participantes por formato ───────────────────────────
export const MAX_PARTICIPANTES: Record<FormatoPartido, number> = {
    'Fútbol 11': 22,
    'Fútbol 7': 14,
    'Fútbol 5': 10
};

// ── Entidad Participante ──────────────────────────────────────────
export interface Participante {
    readonly id: ParticipanteId;
    nombre: string;
    fechaRegistro: Date;
}

// ── Entidad Evento ────────────────────────────────────────────────
export interface Evento {
    readonly id: EventoId;
    titulo: string;
    formato: FormatoPartido;
    fechaISO: string;
    participantes: Participante[];
    maxParticipantes: number;
    completado: boolean;
    creadoEn: Date;
}

// ── Unión Discriminada: EstadoEvento ──────────────────────────────
export interface EventoDisponible {
    tipo: 'DISPONIBLE';
    evento: Evento;
    plazasRestantes: number;
}

export interface EventoCompleto {
    tipo: 'COMPLETO';
    evento: Evento;
    listaEspera: number;
}

export interface EventoFinalizado {
    tipo: 'FINALIZADO';
    evento: Evento;
    totalParticipantes: number;
    fechaFinalizacion: Date;
}

export type EstadoEvento = EventoDisponible | EventoCompleto | EventoFinalizado;

// ── Input para crear un evento (Omit) ─────────────────────────────
export type CrearEventoInput = Omit<Evento,
    'id' | 'participantes' | 'maxParticipantes' | 'completado' | 'creadoEn'
>;

// ── Actualización parcial de un evento (Partial) ──────────────────
export type ActualizarEventoInput = Partial<Omit<Evento,
    'id' | 'creadoEn' | 'participantes'
>>;

// ── Vista resumida de un evento (Pick) ────────────────────────────
export type EventoResumen = Pick<Evento,
    'id' | 'titulo' | 'formato' | 'fechaISO' | 'completado'
>;