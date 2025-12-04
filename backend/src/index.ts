import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import { prisma } from './lib/prisma.js';
import authRouter from './routes/auth.js';
import userRouter from './routes/user.js';
import widgetRouter from './routes/widget.js';
import shiftRouter from './routes/shift.js';
import coinsRouter from './routes/coins.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.send('hello');
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/widget', widgetRouter);
app.use('/shift', shiftRouter);
app.use('/coins', coinsRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  console.log(`ShiftPay backend listening on port ${env.PORT}`);
});

const gracefulShutdown = async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
