import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import sharp from "sharp";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import {
  assertActiveSlideCapacity,
  isValidAdminToken,
  MAX_ACTIVE_PROMOTIONAL_SLIDES,
  SlideLimitError,
  slideInput,
  slideUpdateInput,
} from "../promotional-slides";
import { uploadsRoot } from "../uploads";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const supported = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    if (!supported) return callback(new Error("Upload a JPEG, PNG, or WebP image."));
    return callback(null, true);
  },
});

const publicFields = {
  id: true,
  title: true,
  description: true,
  imageUrl: true,
  buttonLabel: true,
  destinationUrl: true,
  displayOrder: true,
  durationSeconds: true,
  expiresAt: true,
  productId: true,
  categoryId: true,
  product: { select: { name: true, slug: true } },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.PromotionalSlideSelect;

const adminFields = {
  ...publicFields,
  active: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PromotionalSlideSelect;

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authorization = req.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const expected = process.env.ADMIN_API_TOKEN;
  if (isValidAdminToken(expected, token)) return next();
  if (!expected || expected.length < 32) {
    return res.status(503).json({
      error: "Admin API is not configured. Set ADMIN_API_TOKEN to a secret of at least 32 characters.",
    });
  }
  return res.status(401).json({ error: "Administrator authentication required." });
}

function managedImagePath(imageUrl: string) {
  const match = /^\/uploads\/promotional-slides\/([a-f0-9-]+\.webp)$/.exec(imageUrl);
  return match ? path.join(uploadsRoot(), "promotional-slides", match[1]) : null;
}

function getSlideId(req: Request, res: Response) {
  const id = req.params.id;
  if (typeof id !== "string" || !id) {
    res.status(400).json({ error: "A valid slide ID is required." });
    return null;
  }
  return id;
}

async function removeManagedImage(imageUrl: string) {
  const filePath = managedImagePath(imageUrl);
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

function reportError(res: Response, error: unknown) {
  if (error instanceof SlideLimitError) {
    return res.status(409).json({ error: error.message });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
    return res.status(409).json({ error: "Slides changed during this update. Reload and try again." });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return res.status(400).json({ error: "The linked product or category does not exist." });
  }
  console.error("Promotional slide request failed:", error);
  return res.status(500).json({ error: "Could not complete the promotional slide request." });
}

router.get("/promotional-slides", async (_req, res) => {
  try {
    const now = new Date();
    const slides = await prisma.promotionalSlide.findMany({
      where: {
        active: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: publicFields,
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      take: MAX_ACTIVE_PROMOTIONAL_SLIDES,
    });
    res.set("Cache-Control", "public, max-age=15, stale-while-revalidate=60").json(slides);
  } catch (error) {
    reportError(res, error);
  }
});

router.get("/admin/promotional-slides", requireAdmin, async (_req, res) => {
  try {
    res.json(
      await prisma.promotionalSlide.findMany({
        select: adminFields,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      }),
    );
  } catch (error) {
    reportError(res, error);
  }
});

router.post("/admin/promotional-slides", requireAdmin, async (req, res) => {
  const parsed = slideInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Check the slide details.", details: parsed.error.flatten() });
  }
  try {
    const slide = await prisma.$transaction(
      async (tx) => {
        if (parsed.data.active) {
          const activeCount = await tx.promotionalSlide.count({ where: { active: true } });
          assertActiveSlideCapacity(activeCount, true);
          if (!parsed.data.imageUrl) throw new Error("An image is required before publishing a slide.");
        }
        const current = await tx.promotionalSlide.aggregate({ _max: { displayOrder: true } });
        return tx.promotionalSlide.create({
          data: {
            ...parsed.data,
            displayOrder: parsed.data.displayOrder ?? (current._max.displayOrder ?? -1) + 1,
          },
          select: adminFields,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return res.status(201).json(slide);
  } catch (error) {
    if (error instanceof Error && error.message === "An image is required before publishing a slide.") {
      return res.status(400).json({ error: error.message });
    }
    return reportError(res, error);
  }
});

router.put("/admin/promotional-slides/reorder", requireAdmin, async (req, res) => {
  const parsed = z.array(z.string().min(1)).max(1000).safeParse(req.body?.ids);
  if (!parsed.success || new Set(parsed.data).size !== parsed.data.length) {
    return res.status(400).json({ error: "Provide an ordered list of unique slide IDs." });
  }
  try {
    const slides = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.promotionalSlide.findMany({ select: { id: true } });
        if (existing.length !== parsed.data.length || existing.some(({ id }) => !parsed.data.includes(id))) {
          throw new Error("The ordered slide list must include every slide exactly once.");
        }
        await Promise.all(
          parsed.data.map((id, displayOrder) =>
            tx.promotionalSlide.update({ where: { id }, data: { displayOrder } }),
          ),
        );
        return tx.promotionalSlide.findMany({
          select: adminFields,
          orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return res.json(slides);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("The ordered slide list")) {
      return res.status(400).json({ error: error.message });
    }
    return reportError(res, error);
  }
});

router.patch("/admin/promotional-slides/:id/status", requireAdmin, async (req, res) => {
  const parsed = z.object({ active: z.boolean() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Provide an active boolean." });
  const id = getSlideId(req, res);
  if (!id) return;
  try {
    const slide = await prisma.$transaction(
      async (tx) => {
        const current = await tx.promotionalSlide.findUniqueOrThrow({ where: { id } });
        if (parsed.data.active && !current.imageUrl) {
          throw new Error("An image is required before publishing a slide.");
        }
        if (parsed.data.active && !current.active) {
          const activeCount = await tx.promotionalSlide.count({ where: { active: true } });
          assertActiveSlideCapacity(activeCount, true);
        }
        return tx.promotionalSlide.update({
          where: { id: current.id },
          data: { active: parsed.data.active },
          select: adminFields,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return res.json(slide);
  } catch (error) {
    if (error instanceof Error && error.message === "An image is required before publishing a slide.") {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({ error: "Slide not found." });
    }
    return reportError(res, error);
  }
});

router.patch("/admin/promotional-slides/:id", requireAdmin, async (req, res) => {
  const parsed = slideUpdateInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Check the slide details.", details: parsed.error.flatten() });
  }
  const id = getSlideId(req, res);
  if (!id) return;
  try {
    const slide = await prisma.$transaction(
      async (tx) => {
        const current = await tx.promotionalSlide.findUniqueOrThrow({ where: { id } });
        const active = parsed.data.active ?? current.active;
        const imageUrl = parsed.data.imageUrl ?? current.imageUrl;
        if (active && !imageUrl) throw new Error("An image is required before publishing a slide.");
        if (active && !current.active) {
          const activeCount = await tx.promotionalSlide.count({ where: { active: true } });
          assertActiveSlideCapacity(activeCount, true);
        }
        return tx.promotionalSlide.update({
          where: { id: current.id },
          data: parsed.data,
          select: adminFields,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return res.json(slide);
  } catch (error) {
    if (error instanceof Error && error.message === "An image is required before publishing a slide.") {
      return res.status(400).json({ error: error.message });
          }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({ error: "Slide not found." });
    }
    return reportError(res, error);
  }
});

router.post(
  "/admin/promotional-slides/:id/image",
  requireAdmin,
  (req, res, next) => {
    upload.single("image")(req, res, (error) => {
      if (!error) return next();
      const message = error instanceof Error ? error.message : "Invalid image upload.";
      const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ error: message });
    });
  },
  async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Select an image to upload." });
    const id = getSlideId(req, res);
    if (!id) return;
    const filename = `${randomUUID()}.webp`;
    const directory = path.join(uploadsRoot(), "promotional-slides");
    const filePath = path.join(directory, filename);
    try {
      const existing = await prisma.promotionalSlide.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ error: "Slide not found." });
      const metadata = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 }).metadata();
      const formatByMime: Record<string, string> = {
        "image/jpeg": "jpeg",
        "image/png": "png",
        "image/webp": "webp",
      };
      if (!metadata.format || metadata.format !== formatByMime[req.file.mimetype]) {
        return res.status(400).json({ error: "Upload a valid JPEG, PNG, or WebP image." });
      }
      const optimizedImage = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1920, height: 1080, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84, effort: 4 })
        .toBuffer();
      await mkdir(directory, { recursive: true });
      await writeFile(filePath, optimizedImage, { flag: "wx" });
      try {
        const slide = await prisma.promotionalSlide.update({
          where: { id },
          data: { imageUrl: `/uploads/promotional-slides/${filename}` },
          select: adminFields,
        });
        if (slide.imageUrl !== `/uploads/promotional-slides/${filename}`) {
          throw new Error("Uploaded slide image did not persist.");
        }
        try {
          await removeManagedImage(existing.imageUrl);
        } catch (cleanupError) {
          console.error("Could not remove the replaced slide image:", cleanupError);
        }
        return res.json(slide);
      } catch (error) {
        await unlink(filePath);
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
          return res.status(404).json({ error: "Slide not found." });
        }
        throw error;
      }
    } catch (error) {
      return reportError(res, error);
    }
  },
);

router.delete("/admin/promotional-slides/:id", requireAdmin, async (req, res) => {
  const id = getSlideId(req, res);
  if (!id) return;
  try {
    const slide = await prisma.promotionalSlide.delete({ where: { id }, select: { imageUrl: true } });
    await removeManagedImage(slide.imageUrl);
    return res.status(204).end();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({ error: "Slide not found." });
    }
    return reportError(res, error);
  }
});

export default router;

