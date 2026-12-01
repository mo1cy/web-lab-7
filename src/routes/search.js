import { Router } from 'express';
import { HttpError, methodNotAllowed } from '../errors.js';
import { findItem, parseId, toItem } from '../items.js';

export const searchRouter = Router();

searchRouter
  .route('/')
  .get(async (req, res) => {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (parseId(id) === null) {
      throw new HttpError(400, 'INVALID_DATA', 'Параметр id має бути додатним цілим числом');
    }
    const item = toItem(await findItem(id), req);
    if (req.query.includePhoto !== 'on') {
      delete item.photoUrl;
    }
    res.json(item);
  })
  .all(methodNotAllowed('GET, HEAD'));