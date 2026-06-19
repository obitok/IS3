"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const productId = req.query.productId ? parseInt(req.query.productId) : undefined;
    const type = req.query.type;
    const page = parseInt(req.query.page || '1');
    const pageSize = parseInt(req.query.pageSize || '10');
    let movements = await prisma_1.prisma.stockMovement.findMany({
        include: { product: { include: { category: true } } },
        orderBy: { createdAt: 'desc' },
    });
    if (productId)
        movements = movements.filter((m) => m.productId === productId);
    if (type)
        movements = movements.filter((m) => m.type === type);
    const result = (0, serializers_1.paginate)(movements.map(serializers_1.serializeStockMovement), page, pageSize);
    return res.json({ success: true, data: result });
});
router.post('/', async (req, res) => {
    const { productId, type, quantity, reason } = req.body;
    const product = await prisma_1.prisma.product.findUnique({ where: { id: productId } });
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
        prisma_1.prisma.product.update({ where: { id: productId }, data: { stock: newStock } }),
        prisma_1.prisma.stockMovement.create({
            data: {
                productId,
                type,
                quantity: movementQty,
                reason,
                userId: req.userId || 1,
            },
        }),
    ]);
    const created = await prisma_1.prisma.stockMovement.findUnique({
        where: { id: movement.id },
        include: { product: { include: { category: true } } },
    });
    return res.status(201).json({ success: true, data: (0, serializers_1.serializeStockMovement)(created) });
});
exports.default = router;
