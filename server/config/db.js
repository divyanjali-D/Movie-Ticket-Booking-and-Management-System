const mongoose = require('mongoose');

/**
 * Connect to MongoDB Database
 * Uses Mongoose as ODM (Object Document Mapper)
 */
const connectDB = async () => {
  try {
    // Get MongoDB URI from environment variables
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      console.log('⚠️ MONGODB_URI not defined. Continuing without MongoDB for local demo mode.');
      return null;
    }

    // Mongoose connection options
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    };

    // Connect to MongoDB
    const connection = await mongoose.connect(mongoURI, options);

    console.log(`✅ MongoDB Connected Successfully`);
    console.log(`📍 Database Host: ${connection.connection.host}`);
    console.log(`💾 Database Name: ${connection.connection.name}`);

    return connection;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log('⚠️ Continuing without a database connection for local demo mode.');
    return null;
  }
};

/**
 * Disconnect from MongoDB
 * Useful for testing and graceful shutdown
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB Disconnected Successfully');
  } catch (error) {
    console.error(`❌ MongoDB Disconnection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB, disconnectDB };
