export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Extrae un campo de texto de `FormData` (cadena vacía si falta o es un `File`). */
export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

/** Extrae un UUID válido de `FormData`, o `null` si no cumple `UUID_RE`. */
export function uuidField(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return UUID_RE.test(v) ? v : null;
}

/** Extrae un entero corto (`0..999999`) de `FormData`, o `NaN`. */
export function intField(fd: FormData, key: string): number {
  const raw = str(fd, key);
  return /^\d{1,6}$/.test(raw) ? Number(raw) : NaN;
}

export function isAuthorizationError(error: unknown): boolean {
  return error instanceof Error && error.name === "AuthorizationError";
}

/**
 * Manejo estándar de errores en Server Actions: delega primero al mapeador de dominio,
 * luego traduce `AuthorizationError` a un mensaje seguro y relanza errores inesperados.
 */
export function handleActionError<TState extends { error?: string }>(
  error: unknown,
  mapDomainError: (err: unknown) => TState | null,
  authErrorMessage = "Tu rol no permite realizar esta acción.",
): TState {
  const mapped = mapDomainError(error);
  if (mapped !== null) return mapped;
  if (isAuthorizationError(error)) return { error: authErrorMessage } as TState;
  throw error;
}
