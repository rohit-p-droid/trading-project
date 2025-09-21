import axios from "axios";
import { config } from "../config/index.js"

export const getDataFromTwelveDataApi = async (route) => {
    try {
        const url = `${config.TWELVE_DATA_API}/${route}apikey=${config.TWELVE_DATA_API_KEY}`;
        const { data } = await axios.get(url);
        return data.data;
    } catch (error) {
        console.error(error);
        throw new Error("Twelve data api error")
    }
}