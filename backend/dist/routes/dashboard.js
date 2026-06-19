"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/stats', async (_req, res) => {
    const products = await prisma_1.prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
    });
    const customers = await prisma_1.prisma.customer.findMany({ where: { isActive: true } });
    const sales = await prisma_1.prisma.sale.findMany({
        where: { status: 'COMPLETED' },
        include: { items: true },
    });
    const saleItems = await prisma_1.prisma.saleItem.findMany();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaySales = sales.filter((s) => s.createdAt >= today);
    const productSales = {};
    for (const item of saleItems) {
        const sale = sales.find((s) => s.id === item.saleId);
        if (!sale)
            continue;
        if (!productSales[item.productId]) {
            productSales[item.productId] = { quantity: 0, revenue: 0 };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.subtotal;
    }
    const topProducts = Object.entries(productSales)
        .map(([productId, stats]) => {
        const product = products.find((p) => p.id === parseInt(productId));
        return product
            ? { product: (0, serializers_1.serializeProduct)(product), totalSold: stats.quantity, revenue: stats.revenue }
            : null;
    })
        .filter(Boolean)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
    const salesByDay = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        const daySales = sales.filter((s) => s.createdAt >= date && s.createdAt < nextDate);
        salesByDay.push({
            date: date.toISOString().split('T')[0],
            sales: daySales.length,
            revenue: daySales.reduce((sum, s) => sum + s.total, 0),
        });
    }
    const salesByPaymentMethod = [
        { method: 'CASH', count: 0, total: 0 },
        { method: 'TRANSFER', count: 0, total: 0 },
    ];
    for (const sale of sales) {
        const method = sale.paymentMethod === 'TRANSFER' ? 'TRANSFER' : 'CASH';
        const stats = salesByPaymentMethod.find((m) => m.method === method);
        stats.count++;
        stats.total += sale.total;
    }
    return res.json({
        success: true,
        data: {
            totalSales: sales.length,
            totalRevenue: sales.reduce((sum, s) => sum + s.total, 0),
            totalProducts: products.length,
            totalCustomers: customers.length,
            lowStockProducts: products.filter((p) => p.stock <= p.minStock).length,
            todaySales: todaySales.length,
            todayRevenue: todaySales.reduce((sum, s) => sum + s.total, 0),
            topProducts,
            salesByDay,
            salesByPaymentMethod,
        },
    });
});
exports.default = router;
