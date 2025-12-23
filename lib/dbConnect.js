import mongoose from "mongoose";

const MONGODB_URI_FALLBACK = "mongodb://localhost:27017/RHDB";

// Define CONNECTION_STRING at the module level to ensure it's always in scope
const CONNECTION_STRING = process.env.MONGODB_URI || MONGODB_URI_FALLBACK;

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    // If a connection is already established, return the native Db object
    return { conn: cached.conn, db: cached.conn.connection.db };
  }

  if (cached.promise) {
    // If a connection is in progress, wait for it and then return the native Db object
    cached.conn = await cached.promise;
    return { conn: cached.conn, db: cached.conn.connection.db };
  }

  if (!CONNECTION_STRING) { // Check the module-level constant
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local or provide a default."
    );
  }

  try {
    // Use the module-level CONNECTION_STRING here
    cached.promise = mongoose.connect(CONNECTION_STRING, {
      bufferCommands: false,
      bufferTimeoutMS: 30000,
      // REMOVED: useNewUrlParser and useUnifiedTopology are deprecated in Mongoose 6.x+
      // If you are using an older Mongoose version, you might need to re-add them.
    });

    cached.conn = await cached.promise;
    console.log("MongoDB Connected.");
    // Return both the Mongoose connection and the native Db object
    return { conn: cached.conn, db: cached.conn.connection.db };
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

export default dbConnect;