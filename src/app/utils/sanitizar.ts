/**
 * Prevención de XSS en el cliente.
 * 1) Angular ya escapa automáticamente todo lo que se muestra con {{ }}.
 * 2) Además, antes de enviar datos a la API se "desinfectan" los textos:
 *    se quitan etiquetas HTML, URLs "javascript:" y atributos de eventos (onerror=, onclick=).
 */
export function limpiarTexto(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  return valor
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

/** Aplica limpiarTexto a todos los textos de un objeto (también anidados). */
export function sanitizarObjeto<T>(dato: T): T {
  if (typeof dato === 'string') return limpiarTexto(dato) as T;
  if (Array.isArray(dato)) return dato.map((d) => sanitizarObjeto(d)) as T;
  if (dato && typeof dato === 'object') {
    const limpio: Record<string, unknown> = {};
    for (const [clave, valor] of Object.entries(dato as Record<string, unknown>)) {
      limpio[clave] = sanitizarObjeto(valor);
    }
    return limpio as T;
  }
  return dato;
}
