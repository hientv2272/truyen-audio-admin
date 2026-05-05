"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListMusic, Pencil, Plus, Search, Trash2 } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { api, Story } from "@/lib/api";

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    try {
      setStories(await api.listStories());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  async function onDelete(s: Story) {
    if (!confirm(`Xóa truyện "${s.title}"? Tất cả chương sẽ bị xóa.`)) return;
    try {
      await api.deleteStory(s.id);
      setStories((prev) => prev.filter((x) => x.id !== s.id));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  }

  const filtered = stories.filter(
    (s) =>
      !q ||
      s.title.toLowerCase().includes(q.toLowerCase()) ||
      s.author.toLowerCase().includes(q.toLowerCase()) ||
      s.slug.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AdminShell>
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Truyện</h1>
            <p className="text-sm text-[color:var(--muted)]">
              {stories.length} truyện trong hệ thống
            </p>
          </div>
          <Link href="/stories/new" className="btn btn-primary">
            <Plus className="w-4 h-4" /> Tạo truyện mới
          </Link>
        </div>

        <div className="card mb-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--muted)]" />
            <input
              className="input pl-9"
              placeholder="Tìm theo tên truyện, tác giả, slug..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}

        <div className="card overflow-x-auto p-0">
          <table>
            <thead>
              <tr>
                <th style={{ width: 60 }}>Bìa</th>
                <th>Tên truyện</th>
                <th>Tác giả</th>
                <th>Trạng thái</th>
                <th>Loại</th>
                <th>Lượt nghe</th>
                <th style={{ width: 160 }}></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="text-center text-[color:var(--muted)]">
                    Đang tải...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-[color:var(--muted)]">
                    Không tìm thấy truyện
                  </td>
                </tr>
              )}
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.cover_url || "https://via.placeholder.com/40x56/333/666?text=?"}
                      alt={s.title}
                      className="w-10 h-14 object-cover rounded"
                    />
                  </td>
                  <td>
                    <Link
                      href={`/stories/edit?id=${s.id}`}
                      className="font-medium hover:text-[color:var(--primary)]"
                    >
                      {s.title}
                    </Link>
                    <div className="text-xs text-[color:var(--muted)] mt-0.5 flex flex-wrap gap-1">
                      <span>/{s.slug}</span>
                      {s.tags.map((t) => (
                        <span
                          key={t}
                          className={`tag ${
                            t === "HOT"
                              ? "tag-hot"
                              : t === "FULL"
                              ? "tag-full"
                              : "tag-vip"
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="text-[color:var(--muted)] text-sm">{s.author}</td>
                  <td>
                    <span className="text-xs">{s.status}</span>
                  </td>
                  <td>
                    <span
                      className={`tag ${
                        s.state === "VIP" ? "tag-state-vip" : "tag-state-free"
                      }`}
                    >
                      {s.state}
                    </span>
                  </td>
                  <td className="text-sm">{s.listens.toLocaleString()}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/stories/edit?id=${s.id}#chapters`}
                        className="btn btn-secondary !px-2 !py-1"
                        title="Quản lý chương"
                      >
                        <ListMusic className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/stories/edit?id=${s.id}`}
                        className="btn btn-secondary !px-2 !py-1"
                        title="Sửa truyện"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => onDelete(s)}
                        className="btn btn-danger !px-2 !py-1"
                        title="Xóa truyện"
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
      </div>
    </AdminShell>
  );
}
