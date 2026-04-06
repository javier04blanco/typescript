import {
    obtenerEventos,
    obtenerResumenes,
    obtenerRecurso,
    determinarEstado,
    generarReporte
} from './services/api-client.js';
import type { Evento, EstadoEvento } from './domain/types/evento.types.js';

async function main(): Promise<void> {

    // ── Obtener todos los eventos ─────────────────────────────────
    console.log('=== Obtener todos los eventos ===');
    const respuestaEventos = await obtenerEventos();
    console.log(`Código: ${respuestaEventos.codigoEstado} — Éxito: ${respuestaEventos.exito}`);
    console.log(`Total eventos: ${respuestaEventos.datos.length}`);

    // ── Obtener resúmenes (Pick) ───────────────────────────────────
    console.log('\n=== Resúmenes de eventos (Pick) ===');
    const respuestaResumenes = await obtenerResumenes();
    respuestaResumenes.datos.forEach(r => {
        console.log(`[${r.formato}] ${r.titulo} — ${r.completado ? 'Finalizado' : 'Activo'}`);
    });

    // ── Obtener recurso genérico ───────────────────────────────────
    console.log('\n=== Obtener recurso genérico<T> ===');
    const respuestaGenerica = await obtenerRecurso<Evento[]>('/eventos');
    console.log(`Código: ${respuestaGenerica.codigoEstado} — Eventos: ${respuestaGenerica.datos.length}`);

    // ── Recurso no encontrado ─────────────────────────────────────
    console.log('\n=== Recurso no encontrado ===');
    const respuestaError = await obtenerRecurso<Evento>('/eventos/id-inexistente');
    console.log(`Código: ${respuestaError.codigoEstado} — Error: ${respuestaError.errores?.[0]}`);

    // ── Unión Discriminada + Exhaustiveness checking ───────────────
    console.log('\n=== Estado de eventos (Unión Discriminada) ===');
    const eventos = respuestaEventos.datos;

    eventos.forEach(evento => {
        const estado: EstadoEvento = determinarEstado(evento);
        console.log(generarReporte(estado));
    });
}

main().catch(console.error);