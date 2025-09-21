import mongoose from "mongoose";
import { config } from "../config/index.js";


const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${config.MONGO_DB_URL}/${config.DB_NAME}`);
        console.log("[+] MongoDB connected!! DB Host: ", connectionInstance.connection.host);
        return true;
    } catch (error) {
        console.log("[-] MONGO DB connection failed!! Continuing without database...");
        console.log("Error:", error.message);
        return false;
    }
}

export default connectDB;