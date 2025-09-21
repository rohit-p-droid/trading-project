import axios from "axios"
import config from "../config";

const baseApi = axios.create({
  baseURL: config.BASE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export {
    baseApi,
}