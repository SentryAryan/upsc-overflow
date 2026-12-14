import mongoose from "mongoose";

// Cache the connection (and the in-flight connect promise) on globalThis so
// serverless warm invocations and HMR reloads reuse one connection instead
// of opening a new one per request (ARY-183 cold-start fix).
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as {
  _mongoose?: MongooseCache;
};

const cached: MongooseCache =
  globalForMongoose._mongoose ?? { conn: null, promise: null };
globalForMongoose._mongoose = cached;

const dbConnect = async (): Promise<typeof mongoose> => {
  if (cached.conn?.connection.readyState === 1) {
    return cached.conn;
  }
  // Cached connection dropped (ARY-184 F7): clear it (and any settled
  // promise) so the reconnect below runs instead of reusing a dead conn.
  // An in-flight promise (conn still null) is shared via ??= below.
  if (cached.conn) {
    cached.conn = null;
    cached.promise = null;
  }

  const uri = process.env.MONGO_DB_URI;
  if (!uri) {
    throw new Error("MONGO_DB_URI environment variable is not set");
  }

  // Concurrent requests share the same connect attempt.
  cached.promise ??= mongoose
    // Fail a stuck first selection in 5 s instead of the driver default
    // 30 s; a healthy bom1->Atlas connect completes in well under 1 s.
    .connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then((conn) => {
      cached.conn = conn;
      if (process.env.NODE_ENV !== "production") {
        console.log(`Connected to MongoDB: ${conn.connection.host}`);
      }
      return conn;
    })
    .catch((error: unknown) => {
      // Let the next request retry instead of caching a failed promise.
      cached.promise = null;
      throw error instanceof Error
        ? error
        : new Error("Failed to connect to MongoDB");
    });

  return cached.promise;
};

export default dbConnect;
