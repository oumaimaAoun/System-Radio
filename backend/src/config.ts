import "dotenv/config";

export const config = {
  mongoUri: process.env.MONGODB_URI ?? "",
  port: Number(process.env.PORT ?? 4000),
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
  cabinetName: process.env.CABINET_NAME ?? "votre cabinet de radiologie",
};
