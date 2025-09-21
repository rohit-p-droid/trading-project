import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import { config } from "./config/index.js";

const app = express();
const corsOrigin = config.CORS_ORIGIN.split(',').map(origin => origin.trim())
app.use(cors({
    origin: corsOrigin,
    credentials: true,
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

//routes
import stockRoutes from "./routes/stock.route.js"

app.get("/", (req, res) => {
    return res.send("Server Running!!");
})

app.use("/api/v1/stock", stockRoutes);

export { app }