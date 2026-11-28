/**
 * Convierte un texto en un slug ASCII en minúsculas, apto para nombres de archivo y URL.
 * Elimina tildes y diacríticos (á→a, ñ→n), reemplaza cada secuencia de caracteres no
 * alfanuméricos por un guion y recorta guiones en los extremos.
 * Devuelve cadena vacía si no queda ningún carácter alfanumérico.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
