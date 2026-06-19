"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_1 = __importDefault(require("./routes/auth"));
const categories_1 = __importDefault(require("./routes/categories"));
const products_1 = __importDefault(require("./routes/products"));
const customers_1 = __importDefault(require("./routes/customers"));
const users_1 = __importDefault(require("./routes/users"));
const sales_1 = __importDefault(require("./routes/sales"));
const stock_1 = __importDefault(require("./routes/stock"));
const priceHistory_1 = __importDefault(require("./routes/priceHistory"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const auth_2 = require("./middleware/auth");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use(express_1.default.json());
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'HUGUITO BEBIDAS API funcionando' });
});
// Rutas públicas
app.use('/api/auth', auth_1.default);
// Rutas protegidas
app.use('/api/categories', auth_2.authMiddleware, categories_1.default);
app.use('/api/products', auth_2.authMiddleware, products_1.default);
app.use('/api/customers', auth_2.authMiddleware, customers_1.default);
app.use('/api/users', auth_2.authMiddleware, users_1.default);
app.use('/api/sales', auth_2.authMiddleware, sales_1.default);
app.use('/api/stock-movements', auth_2.authMiddleware, stock_1.default);
app.use('/api/price-history', auth_2.authMiddleware, priceHistory_1.default);
app.use('/api/dashboard', auth_2.authMiddleware, dashboard_1.default);
app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Ruta no encontrada' });
});
app.listen(PORT, () => {
    console.log(`API corriendo en http://localhost:${PORT}`);
});
