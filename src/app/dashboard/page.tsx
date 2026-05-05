"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookText, Crown, FolderTree, ListMusic, Users } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { api, Stats } from "@/lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.stats().then(setStats).catch((e) => setError(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-sm text-[color:var(--muted)] mb-6">
          Tổng quan hệ thống nội dung
        </p>

        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard
            icon={BookText}
            label="Truyện"
            value={stats?.stories ?? "-"}
            href="/stories"
          />
          <StatCard
            icon={ListMusic}
            label="Chương"
            value={stats?.chapters ?? "-"}
          />
          <StatCard
            icon={Crown}
            label="Truyện VIP"
            value={stats?.vip_stories ?? "-"}
          />
          <StatCard
            icon={FolderTree}
            label="Danh mục"
            value={stats?.categories ?? "-"}
            href="/categories"
          />
          <StatCard
            icon={Users}
            label="Người dùng"
            value={stats?.users ?? "-"}
            href="/users"
          />
        </div>

        <div className="card">
          <h2 className="font-semibold mb-3">Thao tác nhanh</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/stories/new" className="btn btn-primary">
              + Tạo truyện mới
            </Link>
            <Link href="/categories" className="btn btn-secondary">
              Quản lý danh mục
            </Link>
            <Link href="/stories" className="btn btn-secondary">
              Danh sách truyện
            </Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  href?: string;
}) {
  const inner = (
    <div className="card hover:bg-[color:var(--panel-2)] transition cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        <Icon className="w-4 h-4 text-[color:var(--primary)]" />
        <span className="text-xs text-[color:var(--muted)]">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
