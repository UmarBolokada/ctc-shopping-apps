import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const MAX_ACTIVE_PROMOTIONAL_SLIDES = 4;

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((value) => value || null);

const safeDestination = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use an HTTPS URL or a single-slash relative path.");

const safeImageUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    if (/^\/uploads\/promotional-slides\/[a-f0-9-]+\.webp$/.test(value)) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use an HTTPS image URL or an uploaded promotional slide image.");

const optionalExpiryDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  });

export const slideInput = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(280).default(""),
  imageUrl: safeImageUrl.default(""),
  buttonLabel: optionalText(32),
  destinationUrl: safeDestination.optional().nullable(),
  displayOrder: z.number().int().min(0).max(10000).optional(),
  durationSeconds: z.number().int().min(5).max(120).default(8),
  active: z.boolean().default(false),
  expiresAt: optionalExpiryDate,
  productId: optionalText(100),
  categoryId: optionalText(100),
});

export const slideUpdateInput = slideInput.partial();

export class SlideLimitError extends Error {
  constructor() {
    super("A maximum of four promotional slides may be active.");
    this.name = "SlideLimitError";
  }
}

export function assertActiveSlideCapacity(
  activeCount: number,
  willActivate: boolean,
) {
  if (willActivate && activeCount >= MAX_ACTIVE_PROMOTIONAL_SLIDES) {
    throw new SlideLimitError();
  }
}

export function isValidAdminToken(expected: string | undefined, provided: string) {
  if (!expected || expected.length < 32 || !provided) return false;
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  );
}
