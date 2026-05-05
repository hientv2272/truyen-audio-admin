"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookText,
  ChevronRight,
  FolderTree,
  Home as HomeIcon,
  ListMusic,
  LogOut,
  Users,
} from "lucide-react";
import { api, AdminUser, getToken, getUser, logout } from "@/lib/api";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { href: "/stories", label: "Truyện", icon: BookText },
  { href: "/categories", label: "Danh mục", icon: FolderTree },
  { href: "/users", label: "Người dùng", icon: Users },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUserState] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    api
      .me()
      .then((u) => {
        if (!u.is_admin) {
          logout();
          return;
        }
        setUserState(u);
        setReady(true);
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[color:var(--muted)]">
        Đang tải...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden md:flex w-60 flex-col border-r border-[color:var(--border)] bg-[color:var(--panel)]">
        <div className="px-4 py-5 border-b border-[color:var(--border)] flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-[color:var(--primary)] flex items-center justify-center">
            <ListMusic className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm">Nghe Truyện</div>
            <div className="text-[11px] text-[color:var(--muted)]">Admin Console</div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                  active
                    ? "bg-[color:var(--primary)] text-white"
                    : "text-[color:var(--text)] hover:bg-[color:var(--panel-2)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {active && <ChevronRight className="w-3 h-3 ml-auto" />}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-[color:var(--border)] p-3">
          <div className="text-xs text-[color:var(--muted)]">Đăng nhập</div>
          <div className="text-sm font-medium truncate">
            {user?.name || user?.username}
          </div>
          <button onClick={logout} className="btn btn-secondary w-full mt-2">
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b border-[color:var(--border)] bg-[color:var(--panel)] px-4 py-3 flex items-center justify-between">
          <div className="font-bold">Nghe Truyện Admin</div>
          <button onClick={logout} className="btn btn-secondary">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </header>
        <nav className="md:hidden border-b border-[color:var(--border)] bg-[color:var(--panel)] flex overflow-x-auto">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 px-4 py-3 text-sm border-b-2 ${
                  active
                    ? "border-[color:var(--primary)] text-white"
                    : "border-transparent text-[color:var(--muted)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-4 md:p-8 overflow-x-auto">{children}</main>
      </div>
    </div>
  );
}

export function getCurrentUser(): AdminUser | null {
  return getUser();
}
