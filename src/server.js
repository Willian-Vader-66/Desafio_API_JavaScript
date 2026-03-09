require('dotenv').config();

const app = require('./app');
const { connectToDatabase, disconnectFromDatabase } = require('./config/db');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ordersdb';

let server;

async function shutdown(signal) {
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
    }

    await disconnectFromDatabase();
    console.log(`Server stopped after ${signal}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to shutdown server gracefully', error);
    process.exit(1);
  }
}

async function startServer() {
  try {
    await connectToDatabase(MONGODB_URI);

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});

startServer();
