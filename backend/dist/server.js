"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middleware
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
};
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Routes - PRODUCTION MODE
const scrape_1 = __importDefault(require("./routes/scrape"));
const tokens_1 = __importDefault(require("./routes/tokens"));
const versions_1 = __importDefault(require("./routes/versions"));
app.use('/api/scrape', scrape_1.default);
app.use('/api/tokens', tokens_1.default);
app.use('/api/versions', versions_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', mode: 'production', timestamp: new Date().toISOString() });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: err.message || 'Internal server error',
        timestamp: new Date().toISOString(),
    });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
const PORT = Number(process.env.PORT) || 5001;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`✨ PRODUCTION MODE - Using real Puppeteer scraper`);
});
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    process.exit(0);
});
exports.default = app;
//# sourceMappingURL=server.js.map