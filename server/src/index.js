import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const port = Number(process.env.PORT) || 5001;
const mongoUri = process.env.MONGODB_URI;

// The API should not start unless it has a database connection configured.
if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure it.');
  process.exit(1);
}

try {
  // Wait up to 10 seconds for MongoDB before giving up.
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  const server = app.listen(port, () => {
    console.log(`Daymark API listening on http://localhost:${port}`);
  });

  // Close the server and database connection before the process exits.
  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
