"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { api, Category } from "@/lib/api";

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    try {
      setItems(await api.listCategories());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi");
    }
  }
  useEffect(() => {
    reload();
  }, []);

  async function onDelete(c: Category) {
    if (!confirm(`Xóa danh mục "${c.name}"?`)) return;
    try {
      await api.deleteCategory(c.id);
      setItems((p) => p.filter((x) => x.id !== c.id));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  }

  return (
    <AdminShell>
      <div className="max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Danh mục</h1>
            <p className="text-sm text-[color:var(--muted)]">
              {items.length} danh mục
            </p>
          </div>
          <button onClick={() => setEditing("new")} className="btn btn-primary">
            <Plus className="w-4 h-4" /> Thêm danh mục
          </button>
        </div>

        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}

        <div className="card p-0">
          <table>
            <thead>
              <tr>
                <th>Tên</th>
                <th>Slug</th>
                <th>Thứ tự</th>
                <th style={{ width: 110 }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium">{c.name}</td>
                  <td className="text-[color:var(--muted)] font-mono text-xs">{c.slug}</td>
                  <td className="text-[color:var(--muted)] text-sm">{c.sort_order}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setEditing(c)} className="btn btn-secondary !px-2 !py-1">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => onDelete(c)} className="btn btn-danger !px-2 !py-1">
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
          <CategoryDialog
            initial={editing === "new" ? null : editing}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
          />
        )}
      </div>
    </AdminShell>
  );
}

function CategoryDialog({
  initial,
  onClose,
  onSaved,
}: {
  initial: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [order, setOrder] = useState(initial?.sort_order ?? 0);
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    try {
      if (initial) {
        await api.updateCategory(initial.id, { name, slug, sort_order: order });
      } else {
        await api.createCategory({ name, slug, sort_order: order });
      }
      onSaved();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Lỗi");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-semibold mb-3">
          {initial ? "Chỉnh sửa danh mục" : "Thêm danh mục"}
        </h3>
        <div className="space-y-3">
          <div>
            <div className="label">Tên</div>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <div className="label">Slug</div>
            <input className="input" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
          <div>
            <div className="label">Thứ tự sắp xếp</div>
            <input
              className="input"
              type="number"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value || 0))}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="btn btn-secondary">
            Hủy
          </button>
          <button onClick={onSave} className="btn btn-primary" disabled={saving}>
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
