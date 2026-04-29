import express from "express";
import helmet from "helmet";
import cors from "cors";
import correlationId from "./middleware/correlationId.js";
import logger from "./middleware/logger.js";
import rateLimiter from "./middleware/rateLimiter.js";
import authenticate from "./middleware/authenticate.js";
import authRoutes from "./routes/auth.route.js";
import walletRoutes from "./routes/wallet.route.js";
import authorize from "./middleware/authorize.js";
import adminRoutes from "./routes/admin.route.js";


const app = express();

app.use(helmet());

app.use(cors({
    origin : process.env.ALLOWED_ORIGIN
}));

app.use(express.json());
app.use(correlationId);
app.use(logger);
app.use(rateLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/wallet",authenticate, walletRoutes);
app.use("/api/v1/admin", authenticate, authorize(["admin"]), adminRoutes);

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error",
        correlationId: req.correlationId
    });
});

export default app;