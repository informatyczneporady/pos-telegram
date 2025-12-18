import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize settings
  await storage.initSettings();

  // Categories
  app.get("/api/categories", async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  app.post("/api/categories", async (req, res) => {
    const category = await storage.createCategory(req.body);
    res.json(category);
  });

  app.put("/api/categories/:id", async (req, res) => {
    const category = await storage.updateCategory(req.params.id, req.body);
    res.json(category);
  });

  app.delete("/api/categories/:id", async (req, res) => {
    await storage.deleteCategory(req.params.id);
    res.json({ success: true });
  });

  // Suppliers
  app.get("/api/suppliers", async (req, res) => {
    const suppliers = await storage.getSuppliers();
    res.json(suppliers);
  });

  app.get("/api/suppliers/:id", async (req, res) => {
    const supplier = await storage.getSupplier(req.params.id);
    res.json(supplier);
  });

  app.post("/api/suppliers", async (req, res) => {
    const supplier = await storage.createSupplier(req.body);
    res.json(supplier);
  });

  app.put("/api/suppliers/:id", async (req, res) => {
    const supplier = await storage.updateSupplier(req.params.id, req.body);
    res.json(supplier);
  });

  app.delete("/api/suppliers/:id", async (req, res) => {
    await storage.deleteSupplier(req.params.id);
    res.json({ success: true });
  });

  // Products
  app.get("/api/products", async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get("/api/products/:id", async (req, res) => {
    const product = await storage.getProduct(req.params.id);
    res.json(product);
  });

  app.post("/api/products", async (req, res) => {
    const product = await storage.createProduct(req.body);
    res.json(product);
  });

  app.put("/api/products/:id", async (req, res) => {
    const product = await storage.updateProduct(req.params.id, req.body);
    res.json(product);
  });

  app.delete("/api/products/:id", async (req, res) => {
    await storage.deleteProduct(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/products/:id/stock", async (req, res) => {
    const { quantity } = req.body;
    const product = await storage.updateStock(req.params.id, quantity);
    res.json(product);
  });

  // Customers
  app.get("/api/customers", async (req, res) => {
    const customers = await storage.getCustomers();
    res.json(customers);
  });

  app.get("/api/customers/:id", async (req, res) => {
    const customer = await storage.getCustomer(req.params.id);
    res.json(customer);
  });

  app.post("/api/customers", async (req, res) => {
    const customer = await storage.createCustomer(req.body);
    res.json(customer);
  });

  app.put("/api/customers/:id", async (req, res) => {
    const customer = await storage.updateCustomer(req.params.id, req.body);
    res.json(customer);
  });

  app.delete("/api/customers/:id", async (req, res) => {
    await storage.deleteCustomer(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/customers/:id/loyalty", async (req, res) => {
    const { points } = req.body;
    const customer = await storage.updateLoyaltyPoints(req.params.id, points);
    res.json(customer);
  });

  app.get("/api/customers/:id/orders", async (req, res) => {
    const orders = await storage.getOrdersByCustomer(req.params.id);
    res.json(orders);
  });

  // Promotions
  app.get("/api/promotions", async (req, res) => {
    const promotions = await storage.getPromotions();
    res.json(promotions);
  });

  app.get("/api/promotions/active", async (req, res) => {
    const promotions = await storage.getActivePromotions();
    res.json(promotions);
  });

  app.post("/api/promotions", async (req, res) => {
    const promotion = await storage.createPromotion(req.body);
    res.json(promotion);
  });

  app.put("/api/promotions/:id", async (req, res) => {
    const promotion = await storage.updatePromotion(req.params.id, req.body);
    res.json(promotion);
  });

  app.delete("/api/promotions/:id", async (req, res) => {
    await storage.deletePromotion(req.params.id);
    res.json({ success: true });
  });

  // Orders
  app.get("/api/orders", async (req, res) => {
    const { startDate, endDate } = req.query;
    if (startDate && endDate) {
      const orders = await storage.getOrdersByDateRange(new Date(startDate as string), new Date(endDate as string));
      res.json(orders);
    } else {
      const orders = await storage.getOrders();
      res.json(orders);
    }
  });

  app.get("/api/orders/pending", async (req, res) => {
    const orders = await storage.getPendingOrders();
    res.json(orders);
  });

  app.get("/api/orders/scheduled", async (req, res) => {
    const orders = await storage.getScheduledOrders();
    res.json(orders);
  });

  app.get("/api/orders/:id", async (req, res) => {
    const order = await storage.getOrder(req.params.id);
    res.json(order);
  });

  app.get("/api/orders/:id/items", async (req, res) => {
    const items = await storage.getOrderItems(req.params.id);
    res.json(items);
  });

  app.post("/api/orders", async (req, res) => {
    const { items, ...orderData } = req.body;
    const orderNumber = `ORD-${Date.now()}`;
    const order = await storage.createOrder({ ...orderData, orderNumber });
    
    // Create order items
    if (items && items.length > 0) {
      for (const item of items) {
        await storage.createOrderItem({ ...item, orderId: order.id });
        // Update stock
        await storage.updateStock(item.productId, -item.quantity);
      }
    }

    // Update customer loyalty points if applicable
    if (order.customerId && order.loyaltyPointsEarned) {
      await storage.updateLoyaltyPoints(order.customerId, order.loyaltyPointsEarned);
    }
    if (order.customerId && order.loyaltyPointsUsed) {
      await storage.updateLoyaltyPoints(order.customerId, -order.loyaltyPointsUsed);
    }

    // Update cash session if open
    const currentSession = await storage.getCurrentCashSession();
    if (currentSession) {
      const newTotal = parseFloat(currentSession.totalSales?.toString() || "0") + parseFloat(order.total.toString());
      await storage.updateCashSession(currentSession.id, {
        totalSales: newTotal.toString(),
        transactionCount: (currentSession.transactionCount || 0) + 1,
      });
    }

    res.json(order);
  });

  app.put("/api/orders/:id", async (req, res) => {
    const order = await storage.updateOrder(req.params.id, req.body);
    res.json(order);
  });

  app.post("/api/orders/:id/complete", async (req, res) => {
    const order = await storage.completeOrder(req.params.id);
    res.json(order);
  });

  // Cash Sessions
  app.get("/api/cash-sessions", async (req, res) => {
    const sessions = await storage.getCashSessions();
    res.json(sessions);
  });

  app.get("/api/cash-sessions/current", async (req, res) => {
    const session = await storage.getCurrentCashSession();
    res.json(session);
  });

  app.post("/api/cash-sessions/open", async (req, res) => {
    const existingSession = await storage.getCurrentCashSession();
    if (existingSession) {
      return res.status(400).json({ error: "Kasa jest już otwarta" });
    }
    const session = await storage.openCashSession(req.body);
    res.json(session);
  });

  app.post("/api/cash-sessions/:id/close", async (req, res) => {
    const session = await storage.closeCashSession(req.params.id, req.body);
    res.json(session);
  });

  // Settings
  app.get("/api/settings", async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.put("/api/settings", async (req, res) => {
    const settings = await storage.updateSettings(req.body);
    res.json(settings);
  });

  // Reports
  app.get("/api/reports/sales", async (req, res) => {
    const { startDate, endDate } = req.query;
    const orders = startDate && endDate 
      ? await storage.getOrdersByDateRange(new Date(startDate as string), new Date(endDate as string))
      : await storage.getOrders();
    
    const completedOrders = orders.filter(o => o.status === "completed");
    const totalSales = completedOrders.reduce((sum, o) => sum + parseFloat(o.total.toString()), 0);
    const totalDiscount = completedOrders.reduce((sum, o) => sum + parseFloat(o.discount?.toString() || "0"), 0);
    const avgTransaction = completedOrders.length > 0 ? totalSales / completedOrders.length : 0;

    res.json({
      totalSales,
      totalDiscount,
      transactionCount: completedOrders.length,
      averageTransaction: avgTransaction,
      orders: completedOrders,
    });
  });

  app.get("/api/reports/profit", async (req, res) => {
    const { startDate, endDate } = req.query;
    const orders = startDate && endDate 
      ? await storage.getOrdersByDateRange(new Date(startDate as string), new Date(endDate as string))
      : await storage.getOrders();
    
    const completedOrders = orders.filter(o => o.status === "completed");
    const products = await storage.getProducts();
    
    let totalRevenue = 0;
    let totalCost = 0;
    
    for (const order of completedOrders) {
      const items = await storage.getOrderItems(order.id);
      for (const item of items) {
        const product = products.find(p => p.id === item.productId);
        totalRevenue += parseFloat(item.total.toString());
        if (product) {
          totalCost += parseFloat(product.purchasePrice.toString()) * item.quantity;
        }
      }
    }
    
    const profit = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

    res.json({
      totalRevenue,
      totalCost,
      profit,
      margin,
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
