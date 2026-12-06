import { MongoClient } from "mongodb";

let clientPromise: Promise<MongoClient> | undefined;

export async function getDatabase() {
  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.MONGODB_DB || "sambrama";

  if (!uri) {
    throw new Error("Missing required environment variable: MONGODB_URI");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });

    clientPromise = client.connect().catch((error: unknown) => {
      clientPromise = undefined;
      throw error;
    });
  }

  return (await clientPromise).db(databaseName);
}
