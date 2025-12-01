const mongoose = require('mongoose');

// Simple in-memory storage as fallback
let inMemoryData = {
  users: [],
  clients: [],
  pets: [],
  orders: [],
  appointments: []
};

const connectDB = async () => {
  try {
    let mongoUri;

    if (process.env.NODE_ENV === 'production') {
      mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MONGODB_URI is required in production');
      }
    } else {
      // Try local MongoDB only
      mongoUri = 'mongodb://localhost:27017/vive-barf';
      console.log('🚀 Attempting to connect to local MongoDB...');
      
      try {
        await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          serverSelectionTimeoutMS: 3000
        });
        console.log('✅ Connected to local MongoDB');
        return mongoose.connection;
      } catch (localError) {
        console.log('⚠️ Local MongoDB not available');
        console.log('📝 Using simplified database mode');
        console.log('💡 To install MongoDB: brew install mongodb-community');
        
        // Don't exit, continue without MongoDB
        return null;
      }
    }

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;

  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('📝 Continuing in simplified mode...');
    return null;
  }
};

const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('🔌 MongoDB disconnected');
    }
  } catch (error) {
    console.error('❌ Error disconnecting from MongoDB:', error);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await disconnectDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await disconnectDB();
  process.exit(0);
});

module.exports = { connectDB, disconnectDB, inMemoryData };
