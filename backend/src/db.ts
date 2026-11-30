import mongoose from "mongoose";

export async function connectDb(uri: string) {
  if (!uri) {
    throw new Error("MONGODB_URI manquant : copiez backend/.env.example en backend/.env et renseignez votre chaîne MongoDB Atlas.");
  }
  await mongoose.connect(uri);
  console.log(`MongoDB connecté (base « ${mongoose.connection.name} »)`);
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
