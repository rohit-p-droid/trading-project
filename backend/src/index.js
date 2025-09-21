import { app } from "./app.js";
import connectDB from "./db/index.js";
import { config } from "./config/index.js";

connectDB()
    .then(() => {
        app.listen(config.PORT || 8000, () => {
            console.log("[+] Server running on port: ", config.PORT);
        });
    })
    .catch((error) => {
        console.log("[-] MONGO DB connection failed!!", error);
    });
