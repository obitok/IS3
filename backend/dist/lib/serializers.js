"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toISO = void 0;
exports.serializeUser = serializeUser;
exports.serializeCategory = serializeCategory;
exports.serializeProduct = serializeProduct;
exports.serializeCustomer = serializeCustomer;
exports.serializeSaleItem = serializeSaleItem;
exports.serializeSale = serializeSale;
exports.serializeStockMovement = serializeStockMovement;
exports.paginate = paginate;
const toISO = (date) => date.toISOString();
exports.toISO = toISO;
function serializeUser(user) {
    const { password, ...rest } = user;
    return {
        ...rest,
        createdAt: (0, exports.toISO)(rest.createdAt),
        updatedAt: (0, exports.toISO)(rest.updatedAt),
    };
}
function serializeCategory(category) {
    return {
        ...category,
        createdAt: (0, exports.toISO)(category.createdAt),
    };
}
function serializeProduct(product) {
    return {
        ...product,
        category: product.category ? serializeCategory(product.category) : undefined,
        createdAt: (0, exports.toISO)(product.createdAt),
        updatedAt: (0, exports.toISO)(product.updatedAt),
    };
}
function serializeCustomer(customer) {
    return {
        ...customer,
        createdAt: (0, exports.toISO)(customer.createdAt),
        updatedAt: (0, exports.toISO)(customer.updatedAt),
    };
}
function serializeSaleItem(item) {
    return {
        ...item,
        product: item.product ? serializeProduct(item.product) : undefined,
    };
}
function serializeSale(sale) {
    return {
        ...sale,
        paymentMethod: sale.paymentMethod === 'TRANSFER' ? 'TRANSFER' : 'CASH',
        customer: sale.customer ? serializeCustomer(sale.customer) : undefined,
        user: sale.user ? serializeUser(sale.user) : undefined,
        items: sale.items?.map(serializeSaleItem) ?? [],
        createdAt: (0, exports.toISO)(sale.createdAt),
    };
}
function serializeStockMovement(movement) {
    return {
        ...movement,
        product: movement.product ? serializeProduct(movement.product) : undefined,
        createdAt: (0, exports.toISO)(movement.createdAt),
    };
}
function paginate(items, page = 1, pageSize = 10) {
    const total = items.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const start = (page - 1) * pageSize;
    return {
        data: items.slice(start, start + pageSize),
        total,
        page,
        pageSize,
        totalPages,
    };
}
