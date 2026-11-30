import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

function createAuth() {
  const client = getMongoClient();
  const db = client.db();

  const hasGoogleOAuth = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: {
      enabled: true,
    },
    ...(hasGoogleOAuth
      ? {
          socialProviders: {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID as string,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            },
          },
        }
      : {}),
    plugins: [nextCookies()],
  });
}

type BetterAuthInstance = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as {
  mongoClient?: MongoClient;
  authInstance?: BetterAuthInstance;
};

function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured in client environment variables.");
  }

  if (!globalForAuth.mongoClient) {
    globalForAuth.mongoClient = new MongoClient(uri);
  }
  return globalForAuth.mongoClient;
}

export function getAuth(): BetterAuthInstance {
  if (!globalForAuth.authInstance) {
    globalForAuth.authInstance = createAuth();
  }

  return globalForAuth.authInstance;
}
