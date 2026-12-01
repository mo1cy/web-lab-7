import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import {
  COLUMNS, findItem, itemNotFound, parseId, parseName, parseDescription, toItem,
} from '../items.js';
import { removePhoto } from '../photos.js';

export const inventoryRouter = Router();

inventoryRouter
  .route('/')
  .get(async (req, res) => {
    const rows = await db.any(`SELECT ${COLUMNS} FROM items ORDER BY id`);
    res.json(rows.map((row) => toItem(row, req)));
  })
  .all(methodNotAllowed('GET, HEAD'));

inventoryRouter
  .route('/:id')
  .get(async (req, res) => {
    const row = await findItem(req.params.id);
    res.json(toItem(row, req));
  })
  .patch(async (req, res) => {
    if (!req.is('application/json')) {
      throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Очікується application/json');
    }
    const body = req.body;
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new HttpError(400, 'INVALID_DATA', 'Очікується JSON-об\'єкт');
    }
    if (body.name === undefined && body.description === undefined) {
      throw new HttpError(400, 'INVALID_DATA', 'Передайте name або description');
    }
    const name = body.name === undefined ? null : parseName(body.name);
    const description = body.description === undefined ? null : parseDescription(body.description);

    const id = parseId(req.params.id);
    const row = id === null
      ? null
      : await db.oneOrNone(
        `UPDATE items
         SET name = COALESCE($2, name), description = COALESCE($3, description)
         WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, name, description],
      );
    if (!row) throw itemNotFound();
    res.json(toItem(row, req));
  })
   .delete(async (req, res) => {
    const id = parseId(req.params.id);
    const row = id === null
      ? null
      : await db.oneOrNone('DELETE FROM items WHERE id = $1 RETURNING photo_file', [id]);
    if (!row) throw itemNotFound();
    if (row.photo_file) {
      await removePhoto(req.app.locals.photosDir, row.photo_file);
    }
    res.status(204).end();
  })
  .all(methodNotAllowed('GET, HEAD, PATCH, DELETE'));