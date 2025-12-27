import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { priceRoutes } from './routes/prices';
import { itemRoutes } from './routes/items';
import { setupScheduler } from './services/scheduler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/prices', priceRoutes);
app.use('/api/items', itemRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  
  // 스케줄러 시작 (개발 환경에서는 주석 처리 가능)
  if (process.env.NODE_ENV === 'production') {
    setupScheduler();
  }
});

