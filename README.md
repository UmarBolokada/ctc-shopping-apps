# Cute Things Collection (CTC) — Shopping App Starter

**Stack:** React Native + Expo + TypeScript (mobile), Next.js (admin), Express API, PostgreSQL + Prisma ORM.

## Requirements
Install Node.js LTS, Git, and Docker Desktop (for the local PostgreSQL database). For mobile preview, install Expo Go on your phone. Android Studio is optional if you want an emulator.

## Start the database
From the project root:
```bash
docker compose up -d db
```
Copy `services/api/.env.example` to `services/api/.env`.

## Start the API
```bash
cd services/api
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```
Health check: http://localhost:4000/health
Products: http://localhost:4000/api/products
Published promotional slides: http://localhost:4000/api/promotional-slides

## Start the mobile app
In another terminal:
```bash
cd apps/mobile
npm install
npx expo start
```
Scan the QR code with Expo Go. The first version displays a local sample catalogue so you can preview the design before connecting the API. For a physical phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN IP. For an Android emulator use `http://10.0.2.2:4000/api`.

The homepage carousel loads active promotional slides from the API, uses each slide's configured duration (30 seconds by default), supports swipe, arrows, and dots, and pauses automatic rotation when reduced motion is enabled. If the API is unavailable or has no active slides, it displays a branded fallback.

## Start the admin dashboard
```bash
cd apps/admin
npm install
npm run dev
```
Open http://localhost:3000. The dashboard currently uses sample display data. Open **Promotional slides** from the sidebar to manage the live homepage carousel.

## Promotional slides setup and management

1. Copy `services/api/.env.example` to `services/api/.env`. Set `ADMIN_API_TOKEN` to a private random secret of at least 32 characters. For example, generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Do not put this token in a `NEXT_PUBLIC_` variable or commit it.
2. Keep `UPLOADS_DIR=uploads` for local development, or point it at a persistent writable directory for your deployment. Add `http://localhost:3000` to `CORS_ORIGIN`.
3. Apply migrations with `npx prisma migrate dev` and run `npm run seed` from `services/api`. A fresh database receives seven sample promotional slides with starter Unsplash imagery; replace these with approved CTC artwork. Rerunning the seed does not overwrite existing slide edits.
4. Optionally set `NEXT_PUBLIC_API_URL=http://localhost:4000/api` in `apps/admin/.env.local`. Start both API and admin, open http://localhost:3000/promotional-slides, and enter the API administrator token. It is held in the current browser session only.
5. Add or edit a slide, select a JPEG/PNG/WebP image (up to 8 MB), preview the artwork, and save. Uploads are rotated, resized to fit 1920×1080, and optimized to WebP before being stored on disk. Activate up to seven slides; use the up/down controls to change their order.

Public clients can only read active slides at `GET /api/promotional-slides`. Slide creation, updates, status changes, reordering, image uploads and deletion are under `/api/admin/promotional-slides` and require `Authorization: Bearer <ADMIN_API_TOKEN>`. The shared administrator bearer token must be kept private, rotated if exposed, and sent over HTTPS in production. Uploaded images are served from `/uploads/...`; they are not stored in PostgreSQL. Local filesystem storage requires a persistent volume in production. For multi-instance/serverless deployments, use shared object storage and a CDN before deployment.

Durations are limited to 5–120 seconds. Admin slide tests: create a draft, preview it before activation, upload/replace its image, set a custom duration, activate/deactivate it, reorder it, confirm only active slides appear in the mobile carousel, and delete it. With fewer than seven active slides, the carousel displays the available slides only. Test the fallback by stopping the API or deactivating all slides; test reduced motion in the device accessibility settings.

API tests: `npm test` from `services/api`. Carousel logic tests: `npm test` from `apps/mobile`. Build checks: run `npm run build` in `services/api` and `apps/admin`, and `npm run typecheck` plus `npx expo export --platform android` in `apps/mobile`.

## PostgreSQL
This project uses PostgreSQL directly through Prisma; Supabase is not used. The database schema includes categories, products, customers, orders, order items and payments.

## Payment integrations
Orange Money and Afrimoney are planned payment options, but real provider payment processing is **not connected**. Merchant approval, provider documentation, server-side payment verification and callback handling must be completed before launch. Never put payment secrets in the mobile app.

## Production checklist
Add customer/admin authentication and role-based permissions, connect all mobile screens to the API, implement delivery fees and order status workflows, add product image uploads, tests, validation, rate limiting, backups, privacy policy and monitoring. The sample products, prices, orders and stock are placeholders that must be replaced with CTC's actual catalogue.
