"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/', async (_req, res) => {
    const history = await prisma_1.prisma.priceHistory.findMany({
        include: { product: { include: { category: true } } },
        orderBy: { changedAt: 'desc' },
    });
    const data = history.map((h) => ({
        id: h.id,
        productId: h.productId,
        product: h.product ? (0, serializers_1.serializeProduct)(h.product) : undefined,
        oldPrice: h.oldPrice,
        newPrice: h.newPrice,
        changedAt: (0, serializers_1.toISO)(h.changedAt),
        changedBy: h.changedBy,
    }));
    return res.json({ success: true, data });
});
router.get('/product/:productId', async (req, res) => {
    const productId = parseInt(req.params.productId);
    const history = await prisma_1.prisma.priceHistory.findMany({
        where: { productId },
        orderBy: { changedAt: 'desc' },
    });
    const data = history.map((h) => ({
        id: h.id,
        productId: h.productId,
        oldPrice: h.oldPrice,
        newPrice: h.newPrice,
        changedAt: (0, serializers_1.toISO)(h.changedAt),
        changedBy: h.changedBy,
    }));
    return res.json({ success: true, data });
});
exports.default = router;
