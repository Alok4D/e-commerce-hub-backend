"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const routes_1 = __importDefault(require("./app/routes"));
const globalErrorHandler_1 = __importDefault(require("./app/middlwares/globalErrorHandler"));
const notFound_1 = __importDefault(require("./app/middlwares/notFound"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const config_1 = __importDefault(require("./app/config"));
const app = (0, express_1.default)();
// Ensure MongoDB connection in serverless environments (Vercel)
let isConnected = false;
const ensureDbConnection = async (req, res, next) => {
    if (mongoose_1.default.connection.readyState === 1 || isConnected) {
        return next();
    }
    try {
        if (config_1.default.database_url) {
            await mongoose_1.default.connect(config_1.default.database_url);
            isConnected = true;
        }
        next();
    }
    catch (err) {
        next(err);
    }
};
//parsers
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    ...(config_1.default.client_url ? config_1.default.client_url.split(',').map((u) => u.trim()) : []),
].filter(Boolean);
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin ||
            allowedOrigins.includes(origin) ||
            origin.endsWith('.vercel.app')) {
            callback(null, true);
        }
        else {
            callback(null, true);
        }
    },
    credentials: true,
}));
// application routes
app.use('/api/v1', ensureDbConnection, routes_1.default);
const rootHandler = async (req, res) => {
    res.status(200).json({
        success: true,
        message: '🚀 Nexora E-Commerce Hub API Server is Active & Running!',
        timestamp: new Date().toISOString(),
    });
};
app.get('/', rootHandler);
app.use(globalErrorHandler_1.default);
//Not Found
app.use(notFound_1.default);
exports.default = app;
