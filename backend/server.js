import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import uploadRoutes from './routes/upload.js';
import businessRoutes from './routes/business.js';
import analysisRoutes from './routes/analysis.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));


// Routes
app.use('/api', uploadRoutes);
app.use('/api', businessRoutes);
app.use('/api', analysisRoutes);

// Health check endpoint
app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Tuli Marketing Intelligence API',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════════╗
  ║     🚀 Tuli Marketing Intelligence API     ║
  ║────────────────────────────────────────────║
  ║  Server running on: http://localhost:${PORT}  ║
  ║  Status endpoint:   /api/status            ║
  ╚════════════════════════════════════════════╝
  `);
});

export default app;
