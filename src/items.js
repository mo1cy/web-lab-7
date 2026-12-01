import { HttpError } from './errors.js';
import { db } from './db.js';

export const COLUMNS = 'id, name, description, photo_file, photo_type';
const MAX_NAME_LENGTH = 200;

function invalidData(message) {
  return new HttpError(400, 'INVALID_DATA', message);
}

export function parseName(value) {
  if (value === undefined || (typeof value === 'string' && value.trim() === '')) {
    throw new HttpError(400, 'NAME_REQUIRED', 'Назва обов\'язкова');
  }
  if (typeof value !== 'string' || value.includes('\0')) {
    throw invalidData('Назва має бути рядком');
  }
  const name = value.trim();
  if ([...name].length > MAX_NAME_LENGTH) {
    throw invalidData('Назва довша за 200 символів');
  }
  return name;
}

export function parseDescription(value) {
  if (typeof value !== 'string' || value.includes('\0')) {
    throw invalidData('Опис має бути рядком');
  }
  return value;
}

export function toItem(row, req) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    photoUrl: row.photo_file
      ? `${req.protocol}://${req.get('host')}/inventory/${row.id}/photo`
      : null,
  };
}

const MAX_ID = 2147483647;

export function itemNotFound() {
  return new HttpError(404, 'NOT_FOUND', 'Річ не знайдено');
}

export function parseId(value) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return id <= MAX_ID ? id : null;
}

export async function findItem(idParam) {
  const id = parseId(idParam);
  const row = id === null
    ? null
    : await db.oneOrNone(`SELECT ${COLUMNS} FROM items WHERE id = $1`, [id]);
  if (!row) throw itemNotFound();
  return row;
}