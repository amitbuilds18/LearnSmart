const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = Number(process.env.PORT) || 5000;


const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('Fatal error: JWT_SECRET is missing in environment variables.');
    process.exit(1);
  }

  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`LearnSmart server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
