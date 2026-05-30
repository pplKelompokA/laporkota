const crypto = require("crypto");

// Generate unique ID
const generateId = (prefix = "ID") => {
    return `${prefix}_${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
};

// Format response
const sendResponse = (res, statusCode, message, data = null, errors = null) => {
    res.status(statusCode).json({
        success: statusCode < 400,
        message,
        data,
        errors,
        timestamp: new Date().toISOString()
    });
};

// Handle errors
const handleError = (res, error, statusCode = 500) => {
    console.error(error);
    sendResponse(res, statusCode, error.message || "Terjadi kesalahan", null, error);
};

// Validate required fields
const validateRequired = (obj, requiredFields) => {
    const missing = [];
    requiredFields.forEach(field => {
        if (!obj[field] || obj[field].toString().trim() === "") {
            missing.push(field);
        }
    });
    return missing.length > 0 ? missing : null;
};

module.exports = {
    generateId,
    sendResponse,
    handleError,
    validateRequired
};
