import { randomUUID } from 'node:crypto';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { HttpError } from './errors.js';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_SIZE, files: 1 },
});

export function receivePhoto(req, res, next) {
  if (!req.is('multipart/form-data')) {
    next(new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Очікується multipart/form-data'));
    return;
  }
  upload.single('photo')(req, res, (err) => {
    if (!err) {
      next();
    } else if (err.code === 'LIMIT_FILE_SIZE') {
      next(new HttpError(413, 'PHOTO_TOO_LARGE', 'Фото більше 5 МБ'));
    } else {
      next(new HttpError(400, 'INVALID_DATA', 'Некоректні дані форми'));
    }
  });
}

function startsWith(buffer, bytes, offset = 0) {
  return bytes.every((byte, i) => buffer[offset + i] === byte);
}

export function detectImageType(buffer) {
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mime: 'image/png', ext: 'png' };
  }
  const head = buffer.toString('latin1', 0, 12);
  if (head.startsWith('GIF87a') || head.startsWith('GIF89a')) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

export async function savePhoto(dir, buffer, type) {
  const fileName = `${randomUUID()}.${type.ext}`;
  await writeFile(path.join(dir, fileName), buffer, { flag: 'wx' });
  return fileName;
}

export async function removePhoto(dir, fileName) {
  await rm(path.join(dir, fileName), { force: true });
}