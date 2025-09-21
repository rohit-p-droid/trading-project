import mongoose from "mongoose";
import { config } from "../config/index.js";


const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${config.MONGO_DB_URL}/${config.PORT}`);
        console.log("[+] MongoDB connected!! DB Host: ", connectionInstance.connection.host);
    } catch (error) {
        console.log("[-] MONGO DB connection failed!!");
        process.exit(1);
    }
}

export default connectDB;