import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import { COLUMNS, parseName, parseDescription, toItem } from '../items.js';
import { receivePhoto, detectImageType, savePhoto, removePhoto } from '../photos.js';

export const registerRouter = Router();

registerRouter
  .route('/')
  .post(receivePhoto, async (req, res) => {
    const name = parseName(req.body?.inventory_name);
    const description = parseDescription(req.body?.description ?? '');
    const { photosDir } = req.app.locals;

    let photoFile = null;
    let photoType = null;
    if (req.file) {
      const type = detectImageType(req.file.buffer);
      if (!type) {
        throw new HttpError(400, 'INVALID_PHOTO', 'Дозволені лише JPEG, PNG, GIF або WEBP');
      }
      photoFile = await savePhoto(photosDir, req.file.buffer, type);
      photoType = type.mime;
    }

    let row;
    try {
      row = await db.one(
        `INSERT INTO items (name, description, photo_file, photo_type)
         VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
        [name, description, photoFile, photoType],
      );
    } catch (err) {
      if (photoFile) await removePhoto(photosDir, photoFile);
      throw err;
    }

    res.status(201).location(`/inventory/${row.id}`).json(toItem(row, req));
  })
  .all(methodNotAllowed('POST'));