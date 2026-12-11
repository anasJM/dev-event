import mongoose, { type Mongoose } from "mongoose";

/**
 * Shape of the cached connection state.
 * - `conn`: the resolved Mongoose instance once connected.
 * - `promise`: the in-flight connection attempt, shared by concurrent callers.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

/**
 * Extend the global scope with our cache.
 * In development, Next.js hot-reloads modules on every change, which would
 * otherwise create a new connection each time. Values on `globalThis`
 * survive those reloads, so the connection is reused.
 */
declare global {
  // `var` is required here: `let`/`const` do not attach to the global object.
  var mongooseCache: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

// Reuse the existing cache if present, otherwise initialize an empty one.
const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis.mongooseCache = cached;

/**
 * Connect to MongoDB and return the shared Mongoose instance.
 * Safe to call from any server code (route handlers, server actions,
 * server components): after the first call it returns the cached connection.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  // Fast path: already connected.
  if (cached.conn) {
    return cached.conn;
  }

  // Validate config lazily so builds that never touch the DB don't fail.
  if (!MONGODB_URI) {
    throw new Error(
      "Missing MONGODB_URI environment variable. Define it in .env (or .env.local)."
    );
  }

  // Start a single connection attempt; concurrent callers await the same promise.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      // Fail fast instead of queuing model operations while disconnected.
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear the failed promise so the next call can retry.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectToDatabase;
