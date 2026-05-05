"use client";

import { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { AdminUser, api } from "@/lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listUsers()
      .then(setUsers)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AdminShell>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold mb-1">Người dùng</h1>
        <p className="text-sm text-[color:var(--muted)] mb-6">
          {users.length} người dùng đã đăng ký
        </p>

        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}

        <div className="card p-0">
          <table>
            <thead>
              <tr>
                <th>Tên hiển thị</th>
                <th>Tên đăng nhập</th>
                <th>Email</th>
                <th>Vai trò</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.name}</td>
                  <td className="font-mono text-sm">{u.username}</td>
                  <td className="text-[color:var(--muted)] text-sm">{u.email || "—"}</td>
                  <td>
                    {u.is_admin ? (
                      <span className="inline-flex items-center gap-1 text-yellow-400 text-xs font-semibold">
                        <Crown className="w-3.5 h-3.5" /> Admin
                      </span>
                    ) : (
                      <span className="text-xs text-[color:var(--muted)]">User</span>
                    )}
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
