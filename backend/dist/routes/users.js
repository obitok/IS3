"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const search = req.query.search || '';
    const role = req.query.role;
    const page = parseInt(req.query.page || '1');
    const pageSize = parseInt(req.query.pageSize || '10');
    let users = await prisma_1.prisma.user.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
    if (search) {
        const s = search.toLowerCase();
        users = users.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
    if (role)
        users = users.filter((u) => u.role === role);
    const result = (0, serializers_1.paginate)(users.map(serializers_1.serializeUser), page, pageSize);
    return res.json({ success: true, data: result });
});
router.get('/:id', async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!user)
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    return res.json({ success: true, data: (0, serializers_1.serializeUser)(user) });
});
router.post('/', async (req, res) => {
    const { email, password, name, role } = req.body;
    const hashed = await bcryptjs_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({
        data: { email, password: hashed, name, role },
    });
    return res.status(201).json({ success: true, data: (0, serializers_1.serializeUser)(user) });
});
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { email, password, name, role, isActive } = req.body;
    const data = {};
    if (email !== undefined)
        data.email = email;
    if (name !== undefined)
        data.name = name;
    if (role !== undefined)
        data.role = role;
    if (isActive !== undefined)
        data.isActive = isActive;
    if (password)
        data.password = await bcryptjs_1.default.hash(password, 10);
    try {
        const user = await prisma_1.prisma.user.update({ where: { id }, data });
        return res.json({ success: true, data: (0, serializers_1.serializeUser)(user) });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }
});
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma_1.prisma.user.update({ where: { id }, data: { isActive: false } });
        return res.json({ success: true });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }
});
exports.default = router;
