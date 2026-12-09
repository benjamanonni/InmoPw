export class HttpError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.code = code;
  }
}

export class BadRequestError extends HttpError {
  constructor(message = "La solicitud tiene datos inválidos.") {
    super(400, message, "VALIDATION_ERROR");
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "No encontramos lo que buscabas.") {
    super(404, message, "NOT_FOUND");
  }
}

export class ConflictError extends HttpError {
  constructor(message = "La operación no se puede realizar en el estado actual.") {
    super(409, message, "CONFLICT");
  }
}
