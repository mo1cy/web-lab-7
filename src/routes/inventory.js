import { Router } from 'express';
import { db } from '../db.js';
import { methodNotAllowed } from '../errors.js';
import { COLUMNS, findItem, toItem } from '../items.js';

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
  .all(methodNotAllowed('GET, HEAD'));