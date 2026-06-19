"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/me', auth_1.authMiddleware, async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({ where: { id: req.userId } });
    if (!user)
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    return res.json({ success: true, data: (0, serializers_1.serializeUser)(user) });
});
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email y contraseña requeridos' });
    }
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
        return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }
    const valid = await bcryptjs_1.default.compare(password, user.password);
    if (!valid) {
        return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }
    const token = (0, auth_1.signToken)(user.id);
    return res.json({
        success: true,
        data: { user: (0, serializers_1.serializeUser)(user), token },
    });
});
router.post('/register', async (req, res) => {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name || !role) {
        return res.status(400).json({ success: false, error: 'Datos incompletos' });
    }
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing) {
        return res.status(409).json({ success: false, error: 'El email ya está registrado' });
    }
    const hashed = await bcryptjs_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({
        data: { email, password: hashed, name, role },
    });
    const token = (0, auth_1.signToken)(user.id);
    return res.status(201).json({
        success: true,
        data: { user: (0, serializers_1.serializeUser)(user), token },
    });
});
exports.default = router;
