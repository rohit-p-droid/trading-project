class ApiError extends Error {
    constructor(
        statusCode,
        message = "Something went wrong",
        errors = [],
        stack = ""
    ) {
        super();
        this.statusCode = statusCode;
        this.success = false;
        this.message = message;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }

    }
}

class ApiResponse {
    constructor(statusCode, message = "success", data) {
        this.statusCode = statusCode;
        this.success = statusCode < 400;
        this.message = message;
        this.data = data;
    }
}

/**
 * Create success response
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Success response object
 */
const createSuccessResponse = (data, message = "Operation successful", statusCode = 200) => {
    return new ApiResponse(statusCode, message, data);
};

/**
 * Create error response
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {any} details - Additional error details
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Error response object
 */
const createErrorResponse = (message, code = "ERROR", details = null, statusCode = 500) => {
    return {
        success: false,
        message,
        code,
        details,
        timestamp: new Date().toISOString()
    };
};

export { ApiResponse, ApiError, createSuccessResponse, createErrorResponse }