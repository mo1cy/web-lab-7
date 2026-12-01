import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { methodNotAllowed } from '../errors.js';

const formsDir = fileURLToPath(new URL('../../forms/', import.meta.url));

export const formsRouter = Router();

formsRouter
  .route('/register')
  .get((req, res) => res.sendFile('RegisterForm.html', { root: formsDir }))
  .all(methodNotAllowed('GET, HEAD'));

formsRouter
  .route('/search')
  .get((req, res) => res.sendFile('SearchForm.html', { root: formsDir }))
  .all(methodNotAllowed('GET, HEAD'));