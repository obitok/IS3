"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TAX_RATE = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
const TAX_RATE = 0.1;
exports.TAX_RATE = TAX_RATE;
router.get('/low-stock', async (_req, res) => {
    const products = await prisma_1.prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
    });
    const lowStock = products
        .filter((p) => p.stock <= p.minStock)
        .map(serializers_1.serializeProduct);
    return res.json({ success: true, data: lowStock });
});
router.get('/', async (req, res) => {
    const search = req.query.search || '';
    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId) : undefined;
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : undefined;
    const lowStock = req.query.lowStock === 'true';
    const page = parseInt(req.query.page || '1');
    const pageSize = parseInt(req.query.pageSize || '10');
    let products = await prisma_1.prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
        orderBy: { name: 'asc' },
    });
    if (search) {
        const s = search.toLowerCase();
        products = products.filter((p) => p.name.toLowerCase().includes(s) ||
            p.sku.toLowerCase().includes(s) ||
            p.brand?.toLowerCase().includes(s));
    }
    if (categoryId)
        products = products.filter((p) => p.categoryId === categoryId);
    if (minPrice !== undefined)
        products = products.filter((p) => p.price >= minPrice);
    if (maxPrice !== undefined)
        products = products.filter((p) => p.price <= maxPrice);
    if (lowStock)
        products = products.filter((p) => p.stock <= p.minStock);
    const result = (0, serializers_1.paginate)(products.map(serializers_1.serializeProduct), page, pageSize);
    return res.json({ success: true, data: result });
});
router.get('/:id', async (req, res) => {
    const product = await prisma_1.prisma.product.findUnique({
        where: { id: parseInt(req.params.id) },
        include: { category: true },
    });
    if (!product)
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    return res.json({ success: true, data: (0, serializers_1.serializeProduct)(product) });
});
router.post('/', async (req, res) => {
    const product = await prisma_1.prisma.product.create({
        data: req.body,
        include: { category: true },
    });
    return res.status(201).json({ success: true, data: (0, serializers_1.serializeProduct)(product) });
});
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const existing = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!existing)
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    if (req.body.price !== undefined && req.body.price !== existing.price) {
        await prisma_1.prisma.priceHistory.create({
            data: {
                productId: id,
                oldPrice: existing.price,
                newPrice: req.body.price,
                changedBy: 1,
            },
        });
    }
    const product = await prisma_1.prisma.product.update({
        where: { id },
        data: req.body,
        include: { category: true },
    });
    return res.json({ success: true, data: (0, serializers_1.serializeProduct)(product) });
});
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const product = await prisma_1.prisma.product.update({
            where: { id },
            data: { isActive: false },
            include: { category: true },
        });
        return res.json({ success: true, data: (0, serializers_1.serializeProduct)(product) });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
});
router.post('/:id/stock', async (req, res) => {
    const id = parseInt(req.params.id);
    const { quantity, type, reason } = req.body;
    const product = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!product)
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    const oldStock = product.stock;
    let newStock = oldStock;
    let movementQty = quantity;
    if (type === 'IN')
        newStock = oldStock + quantity;
    else if (type === 'OUT')
        newStock = Math.max(0, oldStock - quantity);
    else {
        newStock = quantity;
        movementQty = newStock - oldStock;
    }
    const [, movement] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.product.update({
            where: { id },
            data: { stock: newStock },
            include: { category: true },
        }),
        prisma_1.prisma.stockMovement.create({
            data: {
                productId: id,
                type,
                quantity: movementQty,
                reason,
                userId: req.userId || 1,
            },
        }),
    ]);
    const updated = await prisma_1.prisma.product.findUnique({
        where: { id },
        include: { category: true },
    });
    return res.json({ success: true, data: (0, serializers_1.serializeProduct)(updated) });
});
exports.default = router;
