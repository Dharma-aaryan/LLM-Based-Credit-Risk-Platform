// backend/src/server.ts
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection, closeConnection } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

// Import routes
import dashboardRoutes from './routes/dashboard';
import analyticsRoutes from './routes/analytics';
import queryRoutes from './routes/query';
import chatRoutes from './routes/chat'; 
import metricsRouter from "./routes/metrics";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/applications', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/query', queryRoutes);
app.use('/api/chat', chatRoutes);  
app.use(errorHandler);
app.use('/api/metrics', metricsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});


// Start server
async function startServer() {
  try {
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('Failed to connect to database. Please check your configuration.');
      process.exit(1);
    }

    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Frontend URL: ${process.env.CORS_ORIGIN}`);
      console.log('='.repeat(50));
      console.log('\n📋 Available endpoints:');
      console.log(`   GET  /api/health`);
      console.log(`   GET  /api/applications`);
      console.log(`   GET  /api/applications/stats`);
      console.log(`   POST /api/chat/message`);  // ADD THIS LINE
      console.log(`   GET  /api/chat/health`);    // ADD THIS LINE
      console.log('\n✅ Server ready to accept requests!\n');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await closeConnection();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  await closeConnection();
  process.exit(0);
});

// Start the server
startServer();
