"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/', async (_req, res) => {
    const categories = await prisma_1.prisma.category.findMany({ orderBy: { name: 'asc' } });
    return res.json({ success: true, data: categories.map(serializers_1.serializeCategory) });
});
router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const category = await prisma_1.prisma.category.findUnique({ where: { id } });
    if (!category)
        return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    return res.json({ success: true, data: (0, serializers_1.serializeCategory)(category) });
});
router.post('/', async (req, res) => {
    const { name } = req.body;
    if (!name)
        return res.status(400).json({ success: false, error: 'Nombre requerido' });
    const category = await prisma_1.prisma.category.create({ data: { name } });
    return res.status(201).json({ success: true, data: (0, serializers_1.serializeCategory)(category) });
});
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { name } = req.body;
    try {
        const category = await prisma_1.prisma.category.update({ where: { id }, data: { name } });
        return res.json({ success: true, data: (0, serializers_1.serializeCategory)(category) });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    }
});
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma_1.prisma.category.delete({ where: { id } });
        return res.json({ success: true });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    }
});
exports.default = router;
