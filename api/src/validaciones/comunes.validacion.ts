/**
 * Verifica que un valor numérico sea un entero estrictamente positivo (id, pagina, cantidad).
 */
export function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

/**
 * Verifica que un valor numérico sea finito y mayor o igual a cero (precio, stock).
 */
export function esNumeroNoNegativo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;
}

/**
 * Verifica que un valor sea un texto no vacío luego de recortar espacios.
 */
export function esTextoNoVacio(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}
