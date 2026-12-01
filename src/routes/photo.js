import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import { COLUMNS, findItem, toItem } from '../items.js';
import { receivePhoto, detectImageType, savePhoto, removePhoto } from '../photos.js';

export const photoRouter = Router();

photoRouter
  .route('/:id/photo')
  .get(async (req, res, next) => {
    const item = await findItem(req.params.id);
    if (!item.photo_file) {
      throw new HttpError(404, 'PHOTO_NOT_FOUND', 'Фото ще не завантажене');
    }
    res.set('Content-Type', item.photo_type);
    res.set('X-Content-Type-Options', 'nosniff');
    res.sendFile(item.photo_file, { root: req.app.locals.photosDir }, (err) => {
      if (!err || res.headersSent) return;
      if (err.code === 'ENOENT') {
        next(new HttpError(404, 'PHOTO_NOT_FOUND', 'Файл фото не знайдено'));
      } else {
        next(err);
      }
    });
  })
  .put(receivePhoto, async (req, res) => {
    const { photosDir } = req.app.locals;
    const item = await findItem(req.params.id);
    if (!req.file) {
      throw new HttpError(400, 'PHOTO_REQUIRED', 'Передайте файл у полі photo');
    }
    const type = detectImageType(req.file.buffer);
    if (!type) {
      throw new HttpError(400, 'INVALID_PHOTO', 'Дозволені лише JPEG, PNG, GIF або WEBP');
    }

    const newFile = await savePhoto(photosDir, req.file.buffer, type);
    let row;
    try {
      row = await db.one(
        `UPDATE items SET photo_file = $2, photo_type = $3
         WHERE id = $1 RETURNING ${COLUMNS}`,
        [item.id, newFile, type.mime],
      );
    } catch (err) {
      await removePhoto(photosDir, newFile);
      throw err;
    }
    if (item.photo_file) await removePhoto(photosDir, item.photo_file);

    res.json(toItem(row, req));
  })
  .all(methodNotAllowed('GET, HEAD, PUT'));