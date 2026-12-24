import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { z } from "zod";
import { prisma } from "./db";
import promotionalSlidesRouter from "./routes/promotional-slides";
import { uploadsRoot } from "./uploads";
import { ProductStatus } from "@prisma/client";

const app = express();
const port = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const orderSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  deliveryAddress: z.string().min(5),
  notes: z.string().optional(),
  paymentMethod: z.enum(["ORANGE_MONEY", "AFRIMONEY", "CASH_ON_DELIVERY"]),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1),
});

app.use(helmet());
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(uploadsRoot()), {
  fallthrough: false,
  immutable: true,
  maxAge: "1y",
}));

app.get("/health", (_req, res) => res.json({ status: "ok", service: "ctc-api" }));
app.get("/api/categories", async (_req, res) => {
  try {
    return res.json(await prisma.category.findMany({ orderBy: { name: "asc" } }));
  } catch (error) {
    console.error("Could not load categories:", error);
    return res.status(500).json({ error: "Could not load categories." });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();
    const featured = req.query.featured === "true";
    const products = await prisma.product.findMany({
      where: {
        status: ProductStatus.ACTIVE,
        ...(featured ? { featured: true } : {}),
        ...(category ? { category: { slug: category } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return res.json(products);
  } catch (error) {
    console.error("Could not load products:", error);
    return res.status(500).json({ error: "Could not load products." });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: req.params.id }, { slug: req.params.id }],
        status: ProductStatus.ACTIVE,
      },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ error: "Product not found." });
    return res.json(product);
  } catch (error) {
    console.error("Could not load product:", error);
    return res.status(500).json({ error: "Could not load product." });
  }
});

app.get("/api/admin/summary", async (_req, res) => {
  try {
    const [products, orders, pendingOrders, revenue] = await Promise.all([
      prisma.product.count({ where: { status: ProductStatus.ACTIVE } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
    ]);
    return res.json({
      products,
      orders,
      pendingOrders,
      revenue: revenue._sum.total ?? 0,
    });
  } catch (error) {
    console.error("Could not load admin summary:", error);
    return res.status(500).json({ error: "Could not load admin summary." });
  }
});

app.use("/api", promotionalSlidesRouter);

app.post("/api/orders", async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Please check the order details.",
      details: parsed.error.flatten(),
    });
  }
  try {
    const data = parsed.data;
    const ids = [...new Set(data.items.map((item) => item.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: ids }, status: ProductStatus.ACTIVE },
    });
    if (products.length !== ids.length) {
      return res.status(400).json({ error: "One or more products are unavailable." });
    }
    const productById = new Map(products.map((product) => [product.id, product]));
    for (const item of data.items) {
      const product = productById.get(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          error: `Not enough stock for ${product?.name || "a requested product"}.`,
        });
      }
    }
    const subtotal = data.items.reduce((sum, item) => {
      const product = productById.get(item.productId);
      return sum + Number(product!.price) * item.quantity;
    }, 0);
    const deliveryFee = 0;
    const orderNumber = `CTC-${Date.now().toString().slice(-8)}`;
    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { email: data.email.toLowerCase() },
        update: { fullName: data.fullName, phone: data.phone },
        create: {
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone,
        },
      });
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId: customer.id,
          subtotal,
          deliveryFee,
          total: subtotal + deliveryFee,
          deliveryAddress: data.deliveryAddress,
          deliveryPhone: data.phone,
          notes: data.notes,
          items: {
            create: data.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: productById.get(item.productId)!.price,
            })),
          },
          payment: {
            create: {
              method: data.paymentMethod,
              amount: subtotal + deliveryFee,
              status: "PENDING",
            },
          },
        },
        include: { items: { include: { product: true } }, payment: true },
      });
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      return created;
    });
    return res.status(201).json(order);
  } catch (error) {
    console.error("Could not create order:", error);
    return res.status(500).json({ error: "Could not create order. Please try again." });
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API request error:", error);
  if (res.headersSent) return;
  return res.status(404).json({ error: "Requested resource was not found." });
});

app.listen(port, () => console.log(`CTC API listening on http://localhost:${port}`));
