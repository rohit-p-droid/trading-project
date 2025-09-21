import { ApiError } from "./response.utils.js";
const asyncHandler = (fn) => async (req, res, next) => {
    try {
        await fn(req, res, next);
    } catch (error) {
        console.log(error);
        
        const errorCode = error.code || 500;
        res.status(errorCode).json(
            new ApiError(errorCode, "Something went wrong!!")
        )
    }
}

export { asyncHandler }