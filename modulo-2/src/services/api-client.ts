import type { Evento, EventoResumen, EstadoEvento, MAX_PARTICIPANTES } from '../domain/types/evento.types.js';
import { MAX_PARTICIPANTES as maxParticipantes } from '../domain/types/evento.types.js';
import { randomUUID } from 'crypto';

// ── Respuesta genérica de API ─────────────────────────────────────
export interface RespuestaAPI<T> {
    codigoEstado: number;
    exito: boolean;
    datos: T;
    errores?: string[];
}

// ── Base de datos simulada en memoria ────────────────────────────
let eventosDB: Evento[] = [
    {
        id: randomUUID(),
        titulo: 'Partido amistoso - Campo Metropolitano',
        formato: 'Fútbol 11',
        fechaISO: '2026-06-15T18:00',
        participantes: [],
        maxParticipantes: maxParticipantes['Fútbol 11'],
        completado: false,
        creadoEn: new Date()
    },
    {
        id: randomUUID(),
        titulo: 'Torneo de verano - Parque Central',
        formato: 'Fútbol 7',
        fechaISO: '2026-07-20T17:00',
        participantes: [],
        maxParticipantes: maxParticipantes['Fútbol 7'],
        completado: false,
        creadoEn: new Date()
    },
    {
        id: randomUUID(),
        titulo: 'Partido rápido - Polideportivo Sur',
        formato: 'Fútbol 5',
        fechaISO: '2026-05-10T19:00',
        participantes: [],
        maxParticipantes: maxParticipantes['Fútbol 5'],
        completado: true,
        creadoEn: new Date()
    }
];

// ── Simulación de latencia de red ─────────────────────────────────
function simularLatencia(ms: number = 200): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Función para construir respuesta estándar ─────────────────────
function respuestaExito<T>(datos: T, codigo: number = 200): RespuestaAPI<T> {
    return { codigoEstado: codigo, exito: true, datos };
}

function respuestaError<T>(errores: string[], codigo: number = 400): RespuestaAPI<T> {
    return { codigoEstado: codigo, exito: false, datos: null as T, errores };
}

// ── Obtener recurso genérico ──────────────────────────────────────
export async function obtenerRecurso<T>(endpoint: string): Promise<RespuestaAPI<T>> {
    await simularLatencia();

    if (endpoint === '/eventos') {
        return respuestaExito(eventosDB as T);
    }

    if (endpoint.startsWith('/eventos/')) {
        const id = endpoint.replace('/eventos/', '');
        const evento = eventosDB.find(e => e.id === id);

        if (!evento) {
            return respuestaError<T>(['Evento no encontrado'], 404);
        }

        return respuestaExito(evento as T);
    }

    return respuestaError<T>(['Endpoint no encontrado'], 404);
}

// ── Obtener todos los eventos ─────────────────────────────────────
export async function obtenerEventos(): Promise<RespuestaAPI<Evento[]>> {
    await simularLatencia();
    return respuestaExito(eventosDB);
}

// ── Obtener resúmenes de eventos (Pick) ───────────────────────────
export async function obtenerResumenes(): Promise<RespuestaAPI<EventoResumen[]>> {
    await simularLatencia();

    const resumenes: EventoResumen[] = eventosDB.map(e => ({
        id: e.id,
        titulo: e.titulo,
        formato: e.formato,
        fechaISO: e.fechaISO,
        completado: e.completado
    }));

    return respuestaExito(resumenes);
}

// ── Determinar estado de un evento (Unión Discriminada) ───────────
export function determinarEstado(evento: Evento): EstadoEvento {
    if (evento.completado) {
        return {
            tipo: 'FINALIZADO',
            evento,
            totalParticipantes: evento.participantes.length,
            fechaFinalizacion: new Date(evento.fechaISO)
        };
    }

    if (evento.participantes.length >= evento.maxParticipantes) {
        return {
            tipo: 'COMPLETO',
            evento,
            listaEspera: 0
        };
    }

    return {
        tipo: 'DISPONIBLE',
        evento,
        plazasRestantes: evento.maxParticipantes - evento.participantes.length
    };
}

// ── Generar reporte de estado (Exhaustiveness checking) ───────────
export function generarReporte(estado: EstadoEvento): string {
    switch (estado.tipo) {
        case 'DISPONIBLE':
            return `✅ "${estado.evento.titulo}" — ${estado.plazasRestantes} plazas disponibles de ${estado.evento.maxParticipantes}`;

        case 'COMPLETO':
            return `🔴 "${estado.evento.titulo}" — Completo (${estado.evento.maxParticipantes}/${estado.evento.maxParticipantes} participantes)`;

        case 'FINALIZADO':
            return `🏁 "${estado.evento.titulo}" — Finalizado con ${estado.totalParticipantes} participantes`;

        default:
            // Exhaustiveness checking con never
            const comprobacionExhaustiva: never = estado;
            throw new Error(`Estado no manejado: ${JSON.stringify(comprobacionExhaustiva)}`);
    }
}