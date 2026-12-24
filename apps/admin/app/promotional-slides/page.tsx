"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import styles from "./promotional-slides.module.css";

type RelationOption = { id: string; name: string; slug: string };
type Slide = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  buttonLabel: string | null;
  destinationUrl: string | null;
  displayOrder: number;
  durationSeconds: number;
  active: boolean;
  productId: string | null;
  categoryId: string | null;
  product?: RelationOption | null;
  category?: RelationOption | null;
  createdAt: string;
  updatedAt: string;
};
type SlideForm = {
  title: string;
  description: string;
  buttonLabel: string;
  destinationUrl: string;
  durationSeconds: number;
  active: boolean;
  productId: string;
  categoryId: string;
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/$/, "");
const emptyForm = (): SlideForm => ({
  title: "",
  description: "",
  buttonLabel: "",
  destinationUrl: "",
  durationSeconds: 30,
  active: false,
  productId: "",
  categoryId: "",
});

export default function PromotionalSlidesPage() {
  const [token, setToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [slides, setSlides] = useState<Slide[]>([]);
  const [products, setProducts] = useState<RelationOption[]>([]);
  const [categories, setCategories] = useState<RelationOption[]>([]);
  const [form, setForm] = useState<SlideForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const storedToken = window.sessionStorage.getItem("ctc-admin-token");
    if (storedToken) {
      setToken(storedToken);
      setTokenInput(storedToken);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError("");
    const request = async <T,>(path: string, adminOnly = true): Promise<T> => {
      const response = await fetch(`${API_URL}${path}`, {
        headers: adminOnly ? { Authorization: `Bearer ${token}` } : undefined,
        cache: "no-store",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${response.status}).`);
      }
      return response.json() as Promise<T>;
    };
    Promise.all([
      request<Slide[]>("/admin/promotional-slides"),
      request<RelationOption[]>("/categories", false),
      request<Array<RelationOption & { category: RelationOption }>>("/products", false),
    ])
      .then(([slideData, categoryData, productData]) => {
        if (!active) return;
        setSlides(slideData);
        setCategories(categoryData);
        setProducts(productData);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        const message = cause instanceof Error ? cause.message : "Could not load promotional slides.";
        setError(message);
        if (
          message.includes("Administrator authentication required") ||
          message.includes("Admin API is not configured")
        ) {
          window.sessionStorage.removeItem("ctc-admin-token");
          setToken("");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const apiRequest = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${token}`);
      if (init.body && !(init.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
      }
      const response = await fetch(`${API_URL}${path}`, {
        ...init,
        headers,
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${response.status}).`);
      }
      if (response.status === 204) return undefined as T;
      return response.json() as Promise<T>;
    },
    [token],
  );

  const orderedSlides = useMemo(
    () => [...slides].sort((a, b) => a.displayOrder - b.displayOrder),
    [slides],
  );
  const activeCount = slides.filter((slide) => slide.active).length;
  const formSlide = useMemo<Slide>(
    () => ({
      id: editingId || "preview",
      ...form,
      imageUrl: previewUrl || slides.find((slide) => slide.id === editingId)?.imageUrl || "",
      buttonLabel: form.buttonLabel || null,
      destinationUrl: form.destinationUrl || null,
      productId: form.productId || null,
      categoryId: form.categoryId || null,
      displayOrder: slides.find((slide) => slide.id === editingId)?.displayOrder ?? slides.length,
      createdAt: "",
      updatedAt: "",
    }),
    [editingId, form, previewUrl, slides],
  );

  const authenticate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = tokenInput.trim();
    if (value.length < 32) {
      setError("Enter the administrator token configured on the API (at least 32 characters).");
      return;
    }
    window.sessionStorage.setItem("ctc-admin-token", value);
    setError("");
    setToken(value);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
    setImageFile(null);
    setPreviewOpen(false);
    setError("");
  };

  const editSlide = (slide: Slide) => {
    setEditingId(slide.id);
    setForm({
      title: slide.title,
      description: slide.description,
      buttonLabel: slide.buttonLabel || "",
      destinationUrl: slide.destinationUrl || "",
      durationSeconds: slide.durationSeconds,
      active: slide.active,
      productId: slide.productId || "",
      categoryId: slide.categoryId || "",
    });
    setImageFile(null);
    setError("");
  };

  const saveSlide = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        title: form.title,
        description: form.description,
        buttonLabel: form.buttonLabel || null,
        destinationUrl: form.destinationUrl || null,
        durationSeconds: Number(form.durationSeconds),
        active: imageFile && !slides.find((slide) => slide.id === editingId)?.active
          ? false
          : form.active,
        productId: form.productId || null,
        categoryId: form.categoryId || null,
      };
      let saved: Slide;
      if (editingId) {
        saved = await apiRequest<Slide>(`/admin/promotional-slides/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        saved = await apiRequest<Slide>("/admin/promotional-slides", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      if (imageFile) {
        const image = new FormData();
        image.append("image", imageFile);
        saved = await apiRequest<Slide>(
          `/admin/promotional-slides/${saved.id}/image`,
          { method: "POST", body: image },
        );
      }
      if (form.active && !saved.active) {
        saved = await apiRequest<Slide>(
          `/admin/promotional-slides/${saved.id}/status`,
          { method: "PATCH", body: JSON.stringify({ active: true }) },
        );
      }
      setSlides((current) => {
        const exists = current.some((slide) => slide.id === saved.id);
        return exists
          ? current.map((slide) => (slide.id === saved.id ? saved : slide))
          : [...current, saved];
      });
      setNotice("Slide saved.");
      setEditingId(saved.id);
      setImageFile(null);
      setForm({
        title: saved.title,
        description: saved.description,
        buttonLabel: saved.buttonLabel || "",
        destinationUrl: saved.destinationUrl || "",
        durationSeconds: saved.durationSeconds,
        active: saved.active,
        productId: saved.productId || "",
        categoryId: saved.categoryId || "",
      });
      setReloadKey((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this slide.");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (slide: Slide) => {
    setBusy(true);
    setError("");
    try {
      const updated = await apiRequest<Slide>(
        `/admin/promotional-slides/${slide.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ active: !slide.active }),
        },
      );
      setSlides((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice(updated.active ? "Slide published." : "Slide deactivated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update slide status.");
    } finally {
      setBusy(false);
    }
  };

  const deleteSlide = async (slide: Slide) => {
    if (!window.confirm(`Delete “${slide.title}”? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest<void>(`/admin/promotional-slides/${slide.id}`, { method: "DELETE" });
      setSlides((current) => current.filter((item) => item.id !== slide.id));
      if (editingId === slide.id) resetForm();
      setNotice("Slide deleted.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the slide.");
    } finally {
      setBusy(false);
    }
  };

  const reorder = async (slide: Slide, offset: -1 | 1) => {
    const index = orderedSlides.findIndex((item) => item.id === slide.id);
    const destination = index + offset;
    if (destination < 0 || destination >= orderedSlides.length) return;
    const next = [...orderedSlides];
    [next[index], next[destination]] = [next[destination], next[index]];
    setBusy(true);
    setError("");
    try {
      const updated = await apiRequest<Slide[]>("/admin/promotional-slides/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids: next.map((item) => item.id) }),
      });
      setSlides(updated);
      setNotice("Slide order updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reorder slides.");
    } finally {
      setBusy(false);
    }
  };

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] || null;
    if (!selected) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (selected.size > 8 * 1024 * 1024) {
      setError("Images must be 8 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setImageFile(selected);
  };

  const imageSource = (imageUrl: string) =>
    /^(https:|blob:|data:)/i.test(imageUrl)
      ? imageUrl
      : `${API_URL.replace(/\/api$/, "")}${imageUrl}`;

  if (!token) {
    return (
      <main className={styles.loginPage}>
        <form className={styles.loginCard} onSubmit={authenticate}>
          <Link className={styles.backLink} href="/">← Back to dashboard</Link>
          <div className={styles.brandMark}>ctc</div>
          <p className={styles.eyebrow}>STORE MANAGEMENT</p>
          <h1>Promotional slides</h1>
          <p className={styles.helpText}>
            Enter the administrator token configured on the CTC API to manage homepage promotions.
          </p>
          <label className={styles.field}>
            Administrator token
            <input
              type="password"
              autoComplete="current-password"
              value={tokenInput}
              onChange={(event) => setTokenInput(event.target.value)}
              placeholder="ADMIN_API_TOKEN"
              required
            />
          </label>
          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.primaryButton} type="submit">Continue securely</button>
        </form>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link className={styles.backLink} href="/">← Dashboard</Link>
          <p className={styles.eyebrow}>STORE MANAGEMENT / HOMEPAGE</p>
          <h1>Promotional slides</h1>
          <p className={styles.helpText}>Create polished homepage campaigns and control exactly what customers see.</p>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.activeCount}>{activeCount} / 7 active</span>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              window.sessionStorage.removeItem("ctc-admin-token");
              setToken("");
            }}
          >
            Sign out
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              resetForm();
              setNotice("");
            }}
          >
            + New slide
          </button>
        </div>
      </header>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
        </div>
      )}
      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <div className={styles.layout}>
        <section className={styles.listPanel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.eyebrow}>CAMPAIGN LIBRARY</p>
              <h2>All slides <span>{slides.length}</span></h2>
            </div>
            {loading && <span className={styles.loading}>Loading…</span>}
          </div>
          {!loading && orderedSlides.length === 0 && (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>✦</span>
              <h3>Start with a lovely first impression.</h3>
              <p>Add a slide, upload its artwork, preview it, then publish when it is ready.</p>
            </div>
          )}
          <div className={styles.slideList}>
            {orderedSlides.map((slide, index) => (
              <article
                className={`${styles.slideRow} ${editingId === slide.id ? styles.selected : ""}`}
                key={slide.id}
              >
                <span className={styles.orderNumber}>{String(index + 1).padStart(2, "0")}</span>
                <div className={styles.thumbnail}>
                  {slide.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageSource(slide.imageUrl)} alt="" />
                  ) : <span>CTC</span>}
                </div>
                <div className={styles.slideInfo}>
                  <strong>{slide.title}</strong>
                  <small>{slide.durationSeconds}s · {slide.product?.name || slide.category?.name || "Collection"}</small>
                  <span className={slide.active ? styles.published : styles.draft}>
                    {slide.active ? "Published" : "Draft"}
                  </span>
                </div>
                <div className={styles.rowActions}>
                  <button type="button" disabled={busy || index === 0} onClick={() => void reorder(slide, -1)} aria-label={`Move ${slide.title} up`}>↑</button>
                  <button type="button" disabled={busy || index === orderedSlides.length - 1} onClick={() => void reorder(slide, 1)} aria-label={`Move ${slide.title} down`}>↓</button>
                  <button type="button" disabled={busy} onClick={() => editSlide(slide)}>Edit</button>
                </div>
              </article>
            ))}
          </div>
          <p className={styles.listHint}>Slides rotate in this order. Only published slides appear in the storefront.</p>
        </section>

        <section className={styles.editorPanel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.eyebrow}>SLIDE EDITOR</p>
              <h2>{editingId ? "Edit promotion" : "Create promotion"}</h2>
            </div>
            {editingId && <button className={styles.textButton} type="button" onClick={resetForm}>Cancel edit</button>}
          </div>

          <form onSubmit={saveSlide}>
            <label className={styles.field}>
              Headline
              <input maxLength={120} required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Discover your signature scent" />
            </label>
            <label className={styles.field}>
              Description
              <textarea maxLength={280} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="A short, thoughtful invitation for your customers." />
            </label>

            <label className={styles.field}>
              Promotional image
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} />
              <small>JPEG, PNG or WebP. Max 8 MB; the API optimizes to responsive WebP.</small>
            </label>
            {(previewUrl || slides.find((slide) => slide.id === editingId)?.imageUrl) && (
              <div className={styles.currentImage}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl || imageSource(slides.find((slide) => slide.id === editingId)!.imageUrl)}
                  alt="Selected promotional artwork preview"
                />
                <span>{imageFile ? "New image selected" : "Current published artwork"}</span>
              </div>
            )}

            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                Button label
                <input maxLength={32} value={form.buttonLabel} onChange={(event) => setForm({ ...form, buttonLabel: event.target.value })} placeholder="Explore fragrance" />
              </label>
              <label className={styles.field}>
                Destination URL
                <input maxLength={2048} value={form.destinationUrl} onChange={(event) => setForm({ ...form, destinationUrl: event.target.value })} placeholder="/shop or https://…" />
              </label>
            </div>

            <div className={styles.fieldGrid}>
              <label className={styles.field}>
                Display duration (seconds)
                <input type="number" min={5} max={120} step={1} required value={form.durationSeconds} onChange={(event) => setForm({ ...form, durationSeconds: Number(event.target.value) })} />
                <small>5–120 seconds. Default: 30 seconds.</small>
              </label>
              <label className={styles.field}>
                Linked product
                <select value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
                  <option value="">No product</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
              </label>
            </div>
            <label className={styles.field}>
              Linked category
              <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>
                <option value="">No category</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>

            <label className={styles.publishToggle}>
              <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
              <span><strong>Publish this slide</strong><small>Active slides are visible in the customer carousel.</small></span>
            </label>
            <div className={styles.formActions}>
              <button type="button" className={styles.secondaryButton} onClick={() => setPreviewOpen(true)}>Preview slide</button>
              <button type="submit" className={styles.primaryButton} disabled={busy || !form.title.trim()}>
                {busy ? "Saving…" : "Save slide"}
              </button>
            </div>
          </form>
          {editingId && (
            <div className={styles.dangerZone}>
              <button type="button" className={styles.deleteButton} disabled={busy} onClick={() => {
                const slide = slides.find((item) => item.id === editingId);
                if (slide) void deleteSlide(slide);
              }}>Delete this slide</button>
            </div>
          )}
        </section>
      </div>

      {previewOpen && (
        <div className={styles.modalBackdrop} role="presentation" onClick={() => setPreviewOpen(false)}>
          <section className={styles.previewModal} role="dialog" aria-modal="true" aria-labelledby="preview-title" onClick={(event) => event.stopPropagation()}>
            <div className={styles.previewHeading}>
              <div><p className={styles.eyebrow}>STOREFRONT PREVIEW</p><h2 id="preview-title">{form.title || "Your promotion"}</h2></div>
              <button type="button" onClick={() => setPreviewOpen(false)} aria-label="Close preview">×</button>
            </div>
            <div className={styles.previewArtwork} style={formSlide.imageUrl ? { backgroundImage: `linear-gradient(90deg,rgba(42,27,26,.76),rgba(42,27,26,.12)),url("${imageSource(formSlide.imageUrl)}")` } : undefined}>
              {!formSlide.imageUrl && <div className={styles.previewBottle}>CTC</div>}
              <div className={styles.previewCopy}>
                <span>CUTE THINGS COLLECTION</span>
                <strong>{form.title || "Discover your signature scent"}</strong>
                <p>{form.description || "Thoughtful finds and beautiful scents, made for your moments."}</p>
                {form.buttonLabel && <b>{form.buttonLabel} ↗</b>}
              </div>
            </div>
            <p className={styles.previewDuration}>Slide duration: {form.durationSeconds || 30} seconds</p>
          </section>
        </div>
      )}
    </main>
  );
}
