export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.status = status;
  }
}

export class BadRequestError extends HttpError {
  constructor(message = "La solicitud tiene datos inválidos.") {
    super(400, message);
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "No encontramos lo que buscabas.") {
    super(404, message);
  }
}
