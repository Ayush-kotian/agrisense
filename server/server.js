import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import soilRoutes from './routes/soilRoutes.js';
import cropRoutes from './routes/cropRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
import profitRoutes from './routes/profitRoutes.js';
import irrigationRoutes from './routes/irrigationRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import diseaseRoutes from './routes/diseaseRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded soil report files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AgriSense Node Backend API',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/soil', soilRoutes);
app.use('/api/crop', cropRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/profit', profitRoutes);
app.use('/api/irrigation', irrigationRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/disease', diseaseRoutes);
app.use('/api/pest-detection', diseaseRoutes);
app.use('/api/pest', diseaseRoutes);

// Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[AgriSense Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
