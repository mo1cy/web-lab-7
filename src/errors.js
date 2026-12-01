export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function methodNotAllowed(allow) {
  return (req, res) => {
    res.set('Allow', allow);
    throw new HttpError(405, 'METHOD_NOT_ALLOWED', `Метод ${req.method} не підтримується`);
  };
}

export function notFound(req, res) {
  throw new HttpError(404, 'NOT_FOUND', 'Ресурс не знайдено');
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.code, message: err.message });
    return;
  }
    if (err.type && err.status >= 400 && err.status < 500) {
    res.status(400).json({ error: 'INVALID_DATA', message: 'Тіло запиту некоректне або завелике' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Внутрішня помилка сервера' });
}