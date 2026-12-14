/** Error con un mensaje apto para mostrarse tal cual en la interfaz. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const NOT_FOUND = "Esta carta ya no está en el buzón.";
