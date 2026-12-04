import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import router from './app/routes';
import globalErrorHandler from './app/middlwares/globalErrorHandler';
import notFound from './app/middlwares/notFound';
import cookieParser from 'cookie-parser';
import config from './app/config';

const app: Application = express();

// Ensure MongoDB connection in serverless environments (Vercel)
let isConnected = false;
const ensureDbConnection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (mongoose.connection.readyState === 1 || isConnected) {
    return next();
  }
  try {
    if (config.database_url) {
      await mongoose.connect(config.database_url as string);
      isConnected = true;
    }
    next();
  } catch (err) {
    next(err);
  }
};

//parsers
app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  ...(config.client_url ? config.client_url.split(',').map((u) => u.trim()) : []),
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  }),
);

// application routes
app.use('/api/v1', ensureDbConnection, router);

const rootHandler = async (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: '🚀 Nexora E-Commerce Hub API Server is Active & Running!',
    timestamp: new Date().toISOString(),
  });
};

app.get('/', rootHandler);

app.use(globalErrorHandler);

//Not Found
app.use(notFound);

export default app;
