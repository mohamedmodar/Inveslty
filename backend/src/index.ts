import express from 'express';
import http from 'http';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import cors from 'cors';
import mongoose from 'mongoose';
import router from './router';
import dotenv from 'dotenv';
import axios from 'axios';

// Load environment variables
dotenv.config();

const PORT = Number(process.env.PORT) || 9000;
const PREDICTOR_API_URL = (process.env.PREDICTOR_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
const MONGO_RETRY_ATTEMPTS = Number(process.env.MONGO_RETRY_ATTEMPTS) || 10;
const MONGO_RETRY_DELAY_MS = Number(process.env.MONGO_RETRY_DELAY_MS) || 3000;

// Comma separated list of allowed browser origins.
const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.set('trust proxy', 1);

app.use(cors({
  origin: (origin, callback) => {
    // Same-origin / server-to-server requests send no Origin header.
    if (!origin || CORS_ORIGINS.includes(origin) || CORS_ORIGINS.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
}));

app.use(compression());
app.use(cookieParser());
app.use(bodyParser.json({ limit: '1mb' }));

// Liveness probe used by Docker / orchestrators.
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    predictor: PREDICTOR_API_URL,
  });
});

// --- Apartment Price Prediction Route ---
// This route acts as a proxy to the Python FastAPI microservice
app.post('/predict-apartment', async (req, res) => {
  try {
    // Forward the request body to the FastAPI service
    const response = await axios.post(`${PREDICTOR_API_URL}/predict`, req.body);

    // Send the prediction from the FastAPI service back to the client
    res.status(200).json(response.data);
  } catch (error: any) {
    console.error('Error calling prediction service:', error.message);

    // Check if the error is from Axios (e.g. service is down)
    if (error.response) {
      // Forward the error status and data from the FastAPI service
      res.status(error.response.status).json(error.response.data);
    } else {
      // Generic error if the service is unreachable
      res.status(503).json({ detail: 'The prediction service is currently unavailable.' });
    }
  }
});

app.use('/', router());

const server = http.createServer(app);

// MongoDB connection setup
const MONGO_USERNAME = process.env.MONGO_USERNAME;
const MONGO_PASSWORD = process.env.MONGO_PASSWORD;
const MONGO_CLUSTER_URL = process.env.MONGO_CLUSTER_URL;
const MONGO_DATABASE = process.env.MONGO_DATABASE;

const MONGO_LOCAL_URL = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/investly';

let MONGO_URL = '';

if (MONGO_USERNAME && MONGO_PASSWORD && MONGO_CLUSTER_URL && MONGO_DATABASE) {
    // if cloud database is used
    MONGO_URL = `mongodb+srv://${encodeURIComponent(MONGO_USERNAME)}:${encodeURIComponent(MONGO_PASSWORD)}@${MONGO_CLUSTER_URL}/${MONGO_DATABASE}?retryWrites=true&w=majority`;
} else {
    // if local database is used
    MONGO_URL = MONGO_LOCAL_URL;
    console.log('No cloud MongoDB credentials found. Falling back to Local MongoDB...');
}

mongoose.Promise = Promise;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Retries so the API survives a database that is still starting up (docker compose).
const connectToMongo = async (): Promise<void> => {
  for (let attempt = 1; attempt <= MONGO_RETRY_ATTEMPTS; attempt++) {
    try {
      console.log(`Connecting to MongoDB (attempt ${attempt}/${MONGO_RETRY_ATTEMPTS})...`);
      await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
      console.log('Successfully connected to MongoDB!');
      return;
    } catch (error: any) {
      console.error(`MongoDB connection error: ${error.message}`);
      if (attempt === MONGO_RETRY_ATTEMPTS) {
        throw error;
      }
      await sleep(MONGO_RETRY_DELAY_MS);
    }
  }
};

connectToMongo()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}/`);
        });
    })
    .catch(() => {
        console.error('Could not connect to MongoDB. Exiting.');
        process.exit(1);
    });

const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down...`);
  server.close(() => {
    mongoose.connection.close().finally(() => process.exit(0));
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
