import dotenv from "dotenv";

dotenv.config({
    path: "./.env",
});

export const config =  {
    MONGO_DB_URL: process.env.MONGO_DB_URL,
    PORT: process.env.PORT,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
    TWELVE_DATA_API: process.env.TWELVE_DATA_API,
    TWELVE_DATA_API_KEY: process.env.TWELVE_DATA_API_KEY,
}