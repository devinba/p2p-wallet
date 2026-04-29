import rateLimit from "express-rate-limit";

const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max : 100,
    message: {
        success: false,
        statusCode: 429,
        message: "Too many request, Please try again"
    }
});

export default rateLimiter;