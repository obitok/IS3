"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const serializers_1 = require("../lib/serializers");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const search = req.query.search || '';
    const page = parseInt(req.query.page || '1');
    const pageSize = parseInt(req.query.pageSize || '10');
    let customers = await prisma_1.prisma.customer.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
    });
    if (search) {
        const s = search.toLowerCase();
        customers = customers.filter((c) => c.name.toLowerCase().includes(s) ||
            c.dni.includes(search) ||
            c.email?.toLowerCase().includes(s));
    }
    const result = (0, serializers_1.paginate)(customers.map(serializers_1.serializeCustomer), page, pageSize);
    return res.json({ success: true, data: result });
});
router.get('/:id', async (req, res) => {
    const customer = await prisma_1.prisma.customer.findUnique({
        where: { id: parseInt(req.params.id) },
    });
    if (!customer)
        return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
    return res.json({ success: true, data: (0, serializers_1.serializeCustomer)(customer) });
});
router.post('/', async (req, res) => {
    const customer = await prisma_1.prisma.customer.create({ data: req.body });
    return res.status(201).json({ success: true, data: (0, serializers_1.serializeCustomer)(customer) });
});
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const customer = await prisma_1.prisma.customer.update({ where: { id }, data: req.body });
        return res.json({ success: true, data: (0, serializers_1.serializeCustomer)(customer) });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
    }
});
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma_1.prisma.customer.update({ where: { id }, data: { isActive: false } });
        return res.json({ success: true });
    }
    catch {
        return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
    }
});
exports.default = router;
