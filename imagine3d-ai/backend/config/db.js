
import mongoose from "mongoose";

const removeLegacyGoogleIdIndex = async () => {
  const db = mongoose.connection.db;
  const usersCollection = db.collection("users");
  const collectionExists = await db
    .listCollections({ name: usersCollection.collectionName }, { nameOnly: true })
    .hasNext();

  if (!collectionExists) return;

  const indexes = await usersCollection.indexes();
  const legacyIndex = indexes.find(
    (index) => index.key?.googleId === 1 && index.unique && !index.sparse
  );
  if (!legacyIndex) return;

  await usersCollection.dropIndex(legacyIndex.name);
  console.info("[db] Removed the obsolete Google ID index; stored users were retained.");
};

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI);

    await removeLegacyGoogleIdIndex();
    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

export default connectDB;
