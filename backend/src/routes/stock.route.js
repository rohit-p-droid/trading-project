import { Router } from "express";
import { getTopIndices, getTopLosersGainers, searchStocks, getStockBySymbol, getStockDetails } from "../controllers/stock.controller.js";

const router = Router();

router.route("/top-indices").get(getTopIndices);
router.route("/top-losers-gainers").get(getTopLosersGainers);
router.route("/search").get(searchStocks);
router.route("/get/:symbol").get(getStockBySymbol);
router.route("/details").get(getStockDetails);


export default router;