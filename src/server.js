import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import { Command, InvalidArgumentError } from 'commander';
import { db } from './db.js';
import { logger } from './logger.js';
import { notFound, errorHandler, methodNotAllowed } from './errors.js';
import { formsRouter } from './routes/forms.js';
import { registerRouter } from './routes/register.js';
import { inventoryRouter } from './routes/inventory.js';
import { photoRouter } from './routes/photo.js';
import { searchRouter } from './routes/search.js';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new InvalidArgumentError('Порт має бути цілим числом від 0 до 65535.');
  }
  return port;
}

const program = new Command();

program
  .helpOption('--help', 'показати довідку')
  .requiredOption('-h, --host <address>', 'адреса сервера')
  .requiredOption('-p, --port <number>', 'порт сервера', parsePort)
  .requiredOption('-c, --cache <path>', 'тека для файлів фото');

program.parse();
const options = program.opts();

const photosDir = path.resolve(options.cache);
await mkdir(photosDir, { recursive: true });
const spec = parse(await readFile(new URL('../openapi.yaml', import.meta.url), 'utf8'));

const connection = await db.connect();
connection.done();
console.log('База: підключення успішне');

const app = express();
app.locals.photosDir = photosDir;
app.use(logger);
app.use(express.json({ limit: '10kb' }));
app.use('/forms', formsRouter);
app.use('/register', registerRouter);
app.use('/inventory', inventoryRouter);
app.use('/inventory', photoRouter);
app.use('/search', searchRouter);
app.use('/docs', (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  return methodNotAllowed('GET, HEAD')(req, res);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app
  .route('/openapi.json')
  .get((req, res) => res.json(spec))
  .all(methodNotAllowed('GET, HEAD'));
app.use(notFound);
app.use(errorHandler);

app.listen(options.port, options.host, (err) => {
  if (err) throw err;
  console.log(`Сервер: http://${options.host}:${options.port}, фото: ${photosDir}`);
});