/**
 * Calcula la media aritmética de un array de números.
 * @returns number | null — null si el array está vacío
 */
export function calcularMedia(datos: number[]): number | null {
    if (datos.length === 0) return null;

    const suma = datos.reduce((acc, val) => acc + val, 0);
    return suma / datos.length;
}

/**
 * Calcula la mediana de un array de números.
 * @returns number | null — null si el array está vacío
 */
export function calcularMediana(datos: number[]): number | null {
    if (datos.length === 0) return null;

    const ordenados = [...datos].sort((a, b) => a - b);
    const mitad = Math.floor(ordenados.length / 2);

    if (ordenados.length % 2 === 0) {
        // Si el array tiene número par de elementos, la mediana es la media de los dos centrales
        return (ordenados[mitad - 1]! + ordenados[mitad]!) / 2;
    }

    return ordenados[mitad]!;
}

/**
 * Filtra los valores atípicos de un array.
 * Un valor es atípico si su distancia a la media supera el límite indicado.
 * @param datos - Array de números
 * @param limite - Distancia máxima permitida respecto a la media
 * @returns number[] — array sin los valores atípicos
 */
export function filtrarAtipicos(datos: number[], limite: number): number[] {
    const media = calcularMedia(datos);
    if (media === null) return [];

    return datos.filter(valor => Math.abs(valor - media) <= limite);
}