"use client";

import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Save, Star } from "lucide-react";
import { api, buildAbsoluteUrl, Category, StoryWriteIn } from "@/lib/api";

const STATUS_OPTIONS = ["Đang cập nhật", "Hoàn thành"];
const STATE_OPTIONS = ["Miễn phí", "VIP"];
const TAG_OPTIONS = ["HOT", "FULL", "VIP"];

export type StoryFormValues = StoryWriteIn;

const EMPTY: StoryFormValues = {
  slug: "",
  title: "",
  author: "",
  cover_url: "",
  description: "",
  duration_label: "",
  listens: 0,
  status: "Đang cập nhật",
  state: "Miễn phí",
  tags: [],
  genre_slugs: [],
  is_featured: false,
};

export default function StoryForm({
  initial,
  onSubmit,
  submitting,
  submitLabel = "Lưu",
}: {
  initial?: Partial<StoryFormValues>;
  onSubmit: (values: StoryFormValues) => Promise<void> | void;
  submitting?: boolean;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<StoryFormValues>({ ...EMPTY, ...initial });
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => {});
  }, []);

  function update<K extends keyof StoryFormValues>(k: K, v: StoryFormValues[K]) {
    setValues((prev) => ({ ...prev, [k]: v }));
  }

  function toggleTag(t: string) {
    update(
      "tags",
      values.tags.includes(t)
        ? values.tags.filter((x) => x !== t)
        : [...values.tags, t],
    );
  }

  function toggleGenre(slug: string) {
    update(
      "genre_slugs",
      values.genre_slugs.includes(slug)
        ? values.genre_slugs.filter((x) => x !== slug)
        : [...values.genre_slugs, slug],
    );
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const r = await api.uploadCover(file);
      update("cover_url", buildAbsoluteUrl(r.url));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Upload thất bại");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="card space-y-3">
            <div>
              <div className="label">Tên truyện *</div>
              <input
                className="input"
                value={values.title}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="label">Slug (URL)</div>
                <input
                  className="input"
                  placeholder="auto-generate-tu-ten"
                  value={values.slug}
                  onChange={(e) => update("slug", e.target.value)}
                />
              </div>
              <div>
                <div className="label">Tác giả</div>
                <input
                  className="input"
                  value={values.author}
                  onChange={(e) => update("author", e.target.value)}
                />
              </div>
            </div>
            <div>
              <div className="label">Mô tả</div>
              <textarea
                className="textarea"
                rows={6}
                value={values.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </div>

          <div className="card space-y-3">
            <h3 className="font-semibold">Tag & Thể loại</h3>
            <div>
              <div className="label">Tag</div>
              <div className="flex flex-wrap gap-2">
                {TAG_OPTIONS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`tag cursor-pointer ${
                      values.tags.includes(t)
                        ? t === "HOT"
                          ? "tag-hot"
                          : t === "FULL"
                          ? "tag-full"
                          : "tag-vip"
                        : "tag-state-free"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="label">Thể loại</div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const active = values.genre_slugs.includes(c.slug);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => toggleGenre(c.slug)}
                      className={`px-2 py-1 rounded text-xs border transition ${
                        active
                          ? "bg-[color:var(--primary)] border-[color:var(--primary)] text-white"
                          : "bg-[color:var(--panel-2)] border-[color:var(--border)] text-[color:var(--muted)]"
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-3">
            <h3 className="font-semibold">Ảnh bìa</h3>
            <div className="flex items-center justify-center bg-[color:var(--panel-2)] rounded h-56 border border-[color:var(--border)] overflow-hidden">
              {values.cover_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={values.cover_url}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-10 h-10 text-[color:var(--muted)]" />
              )}
            </div>
            <input
              className="input"
              placeholder="URL ảnh bìa hoặc upload"
              value={values.cover_url}
              onChange={(e) => update("cover_url", e.target.value)}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={onUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-secondary w-full"
              disabled={uploading}
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              {uploading ? "Đang tải..." : "Upload ảnh bìa"}
            </button>
          </div>

          <div className="card space-y-3">
            <h3 className="font-semibold">Trạng thái</h3>
            <div>
              <div className="label">Tình trạng</div>
              <select
                className="select"
                value={values.status}
                onChange={(e) => update("status", e.target.value)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="label">Loại</div>
              <select
                className="select"
                value={values.state}
                onChange={(e) => update("state", e.target.value)}
              >
                {STATE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="label">Thời lượng</div>
                <input
                  className="input"
                  placeholder="hh:mm:ss"
                  value={values.duration_label}
                  onChange={(e) => update("duration_label", e.target.value)}
                />
              </div>
              <div>
                <div className="label">Lượt nghe</div>
                <input
                  className="input"
                  type="number"
                  value={values.listens}
                  onChange={(e) => update("listens", Number(e.target.value || 0))}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={values.is_featured}
                onChange={(e) => update("is_featured", e.target.checked)}
              />
              <Star className="w-3.5 h-3.5 text-yellow-400" />
              Hiển thị trên banner trang chủ
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 sticky bottom-0 bg-[color:var(--bg)] py-3 -mx-4 px-4 md:mx-0 md:px-0 border-t border-[color:var(--border)]">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
