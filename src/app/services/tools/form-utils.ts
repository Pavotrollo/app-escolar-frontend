/**
 * Convierte una fecha YYYY-MM-DD (o ISO con T) en un objeto Date en zona horaria local.
 */
export function parseFechaLocal(fecha: string | null | undefined): Date | null {
  if (!fecha) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(fecha).trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/**
 * Formatea un objeto Date en YYYY-MM-DD usando la fecha local sin desplazamiento UTC.
 */
export function formatFechaLocal(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calcula la edad en años cumplidos interpretando fechas YYYY-MM-DD en zona horaria local.
 */
export function calcularEdadLocal(fechaNacimiento: string): number {
  if (!fechaNacimiento) return 0;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(fechaNacimiento).trim());
  let nacimiento: Date;
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    nacimiento = new Date(year, month, day);
    if (
      nacimiento.getFullYear() !== year ||
      nacimiento.getMonth() !== month ||
      nacimiento.getDate() !== day
    ) {
      return 0;
    }
  } else {
    nacimiento = new Date(fechaNacimiento);
    if (Number.isNaN(nacimiento.getTime())) return 0;
  }

  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  return edad >= 0 ? edad : 0;
}

/**
 * Extrae el mensaje de error devuelto por el backend y asigna errores por campo si existen en el modelo.
 */
export function extractBackendErrorMessage(
  error: any,
  formModel: Record<string, any>,
  errorsObj: Record<string, any>,
  fallback: string
): string {
  const payload = error?.error;
  if (!payload) {
    return fallback;
  }
  if (typeof payload === 'string') {
    return payload;
  }
  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message;
  }
  if (typeof payload.detail === 'string' && payload.detail.trim()) {
    return payload.detail;
  }
  const fieldErrors = payload.errors && typeof payload.errors === 'object' ? payload.errors : payload;
  if (fieldErrors && typeof fieldErrors === 'object') {
    let firstMessage = '';
    for (const [field, value] of Object.entries(fieldErrors)) {
      const msg = Array.isArray(value) ? value[0] : value;
      if (typeof msg === 'string' && msg.trim()) {
        if (field in formModel) {
          errorsObj[field] = msg;
        }
        if (!firstMessage) {
          firstMessage = msg;
        }
      }
    }
    if (firstMessage) {
      return firstMessage;
    }
  }
  return fallback;
}

export function permitirSoloLetras(event: KeyboardEvent): void {
  if (event.key.length > 1) {
    return;
  }
  if (!/^[A-Za-zÑñáéíóúÁÉÍÓÚÜü ]$/.test(event.key)) {
    event.preventDefault();
  }
}

export function permitirSoloNumeros(event: KeyboardEvent): void {
  if (event.key.length > 1) {
    return;
  }
  if (!/^\d$/.test(event.key)) {
    event.preventDefault();
  }
}
