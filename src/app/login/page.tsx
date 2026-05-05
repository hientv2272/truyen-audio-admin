"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ListMusic } from "lucide-react";
import { api, setToken, setUser } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(identifier, password);
      if (!res.user.is_admin) {
        setError("Tài khoản này không có quyền admin.");
        setLoading(false);
        return;
      }
      setToken(res.access_token);
      setUser(res.user);
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-12 w-12 rounded-md bg-[color:var(--primary)] flex items-center justify-center">
            <ListMusic className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-bold text-lg">Nghe Truyện</div>
            <div className="text-xs text-[color:var(--muted)]">Admin Console</div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="card space-y-3">
          <div>
            <div className="label">Tên đăng nhập / Email</div>
            <input
              className="input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div>
            <div className="label">Mật khẩu</div>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="text-sm text-[color:var(--danger)] bg-red-500/10 border border-red-500/30 rounded p-2">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="btn btn-primary w-full py-2.5"
            disabled={loading}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
          <div className="text-xs text-[color:var(--muted)] text-center">
            Mặc định: <code>admin</code> / <code>admin123</code>
          </div>
        </form>
      </div>
    </div>
  );
}
