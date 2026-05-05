"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, Crown, Loader2, Music, Pencil, Plus, Trash2 } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import StoryForm from "@/components/StoryForm";
import {
  api,
  buildAbsoluteUrl,
  Chapter,
  ChapterWriteIn,
  StoryDetail,
  StoryWriteIn,
} from "@/lib/api";

export default function EditStoryRoute() {
  return (
    <Suspense fallback={null}>
      <EditStoryPage />
    </Suspense>
  );
}

function EditStoryPage() {
  const params = useSearchParams();
  const id = Number(params.get("id"));
  const router = useRouter();
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingNewChapter, setPendingNewChapter] = useState(0);

  async function reload() {
    try {
      setStory(await api.getStory(id));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi");
    }
  }

  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) return;
    reload();
  }, [id]);

  async function onSubmit(v: StoryWriteIn) {
    setSubmitting(true);
    setError(null);
    try {
      await api.updateStory(id, v);
      await reload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setSubmitting(false);
    }
  }

  if (!story) {
    return (
      <AdminShell>
        <div className="text-[color:var(--muted)]">Đang tải...</div>
        {error && <div className="text-[color:var(--danger)] mt-2">{error}</div>}
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="max-w-6xl">
        <Link
          href="/stories"
          className="text-sm text-[color:var(--muted)] hover:text-white inline-flex items-center gap-1 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách
        </Link>
        <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">{story.title}</h1>
            <p className="text-sm text-[color:var(--muted)]">
              /{story.slug} · {story.chapters.length} chương
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setPendingNewChapter((n) => n + 1)}
              className="btn btn-primary"
            >
              <Plus className="w-4 h-4" /> Thêm chương
            </button>
            <button
              onClick={async () => {
                if (
                  !confirm(`Xóa truyện "${story.title}"? Tất cả chương sẽ bị xóa.`)
                )
                  return;
                await api.deleteStory(id);
                router.replace("/stories");
              }}
              className="btn btn-danger"
            >
              <Trash2 className="w-4 h-4" /> Xóa truyện
            </button>
          </div>
        </div>

        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}

        <h2 id="chapters" className="text-lg font-semibold mb-2">
          Chương ({story.chapters.length})
        </h2>
        <ChaptersSection
          storyId={id}
          initial={story.chapters}
          onChanged={reload}
          openNewSignal={pendingNewChapter}
        />

        <h2 className="text-lg font-semibold mt-8 mb-2">Thông tin truyện</h2>
        <StoryFormWrapper
          story={story}
          submitting={submitting}
          onSubmit={onSubmit}
        />
      </div>
    </AdminShell>
  );
}

function StoryFormWrapper({
  story,
  submitting,
  onSubmit,
}: {
  story: StoryDetail;
  submitting: boolean;
  onSubmit: (v: StoryWriteIn) => Promise<void>;
}) {
  const [genreSlugs, setGenreSlugs] = useState<string[] | null>(null);
  useEffect(() => {
    api
      .publicCategories()
      .then((cats) => {
        const map = new Map(cats.map((c) => [c.name, c.slug]));
        setGenreSlugs(
          (story.genres.map((n) => map.get(n)).filter(Boolean) as string[]) || [],
        );
      })
      .catch(() => setGenreSlugs([]));
  }, [story.id]);

  if (genreSlugs === null) {
    return <div className="text-[color:var(--muted)]">Đang tải biểu mẫu...</div>;
  }

  const initial: StoryWriteIn = {
    slug: story.slug,
    title: story.title,
    author: story.author,
    cover_url: story.cover_url,
    description: story.description,
    duration_label: story.duration_label,
    listens: story.listens,
    status: story.status,
    state: story.state,
    tags: story.tags,
    genre_slugs: genreSlugs,
    is_featured: story.is_featured,
  };

  return (
    <StoryForm
      initial={initial}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel="Cập nhật"
    />
  );
}

function ChaptersSection({
  storyId,
  initial,
  onChanged,
  openNewSignal,
}: {
  storyId: number;
  initial: Chapter[];
  onChanged: () => void;
  openNewSignal?: number;
}) {
  const [chapters, setChapters] = useState<Chapter[]>(initial);
  const [editing, setEditing] = useState<Chapter | "new" | null>(null);

  useEffect(() => setChapters(initial), [initial]);
  useEffect(() => {
    if (openNewSignal && openNewSignal > 0) setEditing("new");
  }, [openNewSignal]);

  async function onSave(data: ChapterWriteIn) {
    if (editing === "new") {
      const created = await api.createChapter(storyId, data);
      setChapters((p) => [...p, created].sort((a, b) => a.index - b.index));
    } else if (editing) {
      const updated = await api.updateChapter(editing.id, data);
      setChapters((p) => p.map((c) => (c.id === updated.id ? updated : c)));
    }
    setEditing(null);
    onChanged();
  }

  async function onDelete(c: Chapter) {
    if (!confirm(`Xóa chương "${c.title}"?`)) return;
    await api.deleteChapter(c.id);
    setChapters((p) => p.filter((x) => x.id !== c.id));
    onChanged();
  }

  return (
    <div className="card p-0">
      <div className="p-3 flex items-center justify-between border-b border-[color:var(--border)]">
        <div className="text-sm text-[color:var(--muted)]">
          Quản lý danh sách chương, đặt VIP, upload audio
        </div>
        <button onClick={() => setEditing("new")} className="btn btn-primary">
          <Plus className="w-4 h-4" /> Thêm chương
        </button>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th style={{ width: 70 }}>#</th>
              <th>Tiêu đề</th>
              <th>Thời lượng</th>
              <th>VIP</th>
              <th>Audio</th>
              <th style={{ width: 110 }}></th>
            </tr>
          </thead>
          <tbody>
            {chapters.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-[color:var(--muted)]">
                  Chưa có chương nào
                </td>
              </tr>
            )}
            {chapters.map((c) => (
              <tr key={c.id}>
                <td className="font-mono">{c.index}</td>
                <td>{c.title}</td>
                <td className="text-sm text-[color:var(--muted)]">{c.duration}</td>
                <td>{c.is_vip && <Crown className="w-4 h-4 text-yellow-400" />}</td>
                <td>
                  {c.audio_url ? (
                    <a
                      href={buildAbsoluteUrl(c.audio_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[color:var(--primary)] inline-flex items-center gap-1"
                    >
                      <Music className="w-3.5 h-3.5" /> file
                    </a>
                  ) : (
                    <span className="text-xs text-[color:var(--muted)]">—</span>
                  )}
                </td>
                <td>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => setEditing(c)}
                      className="btn btn-secondary !px-2 !py-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(c)}
                      className="btn btn-danger !px-2 !py-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ChapterDialog
          initial={editing === "new" ? null : editing}
          nextIndex={
            editing === "new"
              ? chapters.length > 0
                ? Math.max(...chapters.map((c) => c.index)) + 1
                : 1
              : 0
          }
          onClose={() => setEditing(null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}

function ChapterDialog({
  initial,
  nextIndex,
  onClose,
  onSave,
}: {
  initial: Chapter | null;
  nextIndex: number;
  onClose: () => void;
  onSave: (data: ChapterWriteIn) => Promise<void>;
}) {
  const [data, setData] = useState<ChapterWriteIn>({
    index: initial?.index ?? nextIndex,
    title: initial?.title ?? "",
    duration: initial?.duration ?? "",
    audio_url: initial?.audio_url ?? "",
    is_vip: initial?.is_vip ?? false,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const r = await api.uploadAudio(file);
      setData((p) => ({ ...p, audio_url: buildAbsoluteUrl(r.url) }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Upload thất bại");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="card max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold mb-3">
          {initial ? `Chỉnh sửa chương #${initial.index}` : "Thêm chương mới"}
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="label">Số thứ tự</div>
              <input
                className="input"
                type="number"
                value={data.index}
                onChange={(e) =>
                  setData({ ...data, index: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <div className="label">Thời lượng</div>
              <input
                className="input"
                placeholder="hh:mm:ss"
                value={data.duration}
                onChange={(e) => setData({ ...data, duration: e.target.value })}
              />
            </div>
          </div>
          <div>
            <div className="label">Tiêu đề</div>
            <input
              className="input"
              value={data.title}
              onChange={(e) => setData({ ...data, title: e.target.value })}
            />
          </div>
          <div>
            <div className="label">URL audio</div>
            <input
              className="input"
              value={data.audio_url}
              onChange={(e) => setData({ ...data, audio_url: e.target.value })}
            />
            <label className="btn btn-secondary mt-2 cursor-pointer">
              {uploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {uploading ? "Đang tải..." : "Upload audio"}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={onUpload}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={data.is_vip}
              onChange={(e) => setData({ ...data, is_vip: e.target.checked })}
            />
            <Crown className="w-3.5 h-3.5 text-yellow-400" /> Chương VIP
          </label>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="btn btn-secondary">
            Hủy
          </button>
          <button
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(data);
              } catch (e: unknown) {
                alert(e instanceof Error ? e.message : "Lỗi");
              } finally {
                setSaving(false);
              }
            }}
            className="btn btn-primary"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
