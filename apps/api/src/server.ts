import app from './app';
import { config } from './config/env';
import prisma from './config/database';

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    app.listen(config.port, () => {
      console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🎓  UniEvents API Server                       ║
║                                                  ║
║   Environment : ${config.nodeEnv.padEnd(15)}          ║
║   Port        : ${String(config.port).padEnd(15)}          ║
║   Health      : http://localhost:${config.port}/health   ║
║   API Base    : http://localhost:${config.port}/api/v1   ║
║                                                  ║
╚══════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🔄 SIGTERM received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🔄 SIGINT received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
