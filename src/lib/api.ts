"use client";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://truyen-api-zjkaxcch.fly.dev";

const TOKEN_KEY = "truyen_admin_token";
const USER_KEY = "truyen_admin_user";

export type AdminUser = {
  id: number;
  username: string;
  name: string;
  email?: string | null;
  is_admin: boolean;
};

export type Story = {
  id: number;
  slug: string;
  title: string;
  author: string;
  cover_url: string;
  description?: string;
  duration_label: string;
  listens: number;
  status: string;
  state: string;
  tags: string[];
  genres: string[];
  is_featured: boolean;
};

export type StoryDetail = Story & { description: string; chapters: Chapter[] };

export type Chapter = {
  id: number;
  story_id: number;
  index: number;
  title: string;
  duration: string;
  audio_url: string;
  is_vip: boolean;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
};

export type Stats = {
  stories: number;
  chapters: number;
  users: number;
  categories: number;
  vip_stories: number;
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(t: string) {
  window.localStorage.setItem(TOKEN_KEY, t);
}

export function getUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as AdminUser) : null;
}

export function setUser(u: AdminUser) {
  window.localStorage.setItem(USER_KEY, JSON.stringify(u));
}

export function logout() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.location.href = "/login";
}

async function http<T>(
  path: string,
  options: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let body = options.body;
  if (options.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.json);
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers, body });
  if (res.status === 401) {
    logout();
    throw new Error("Phiên đăng nhập đã hết hạn");
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {}
    throw new Error(detail || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  // auth
  login: (identifier: string, password: string) =>
    http<{ access_token: string; user: AdminUser }>("/api/auth/login", {
      method: "POST",
      json: { identifier, password },
    }),
  me: () => http<AdminUser>("/api/me"),

  // stats
  stats: () => http<Stats>("/api/admin/stats"),

  // categories
  listCategories: () => http<Category[]>("/api/admin/categories"),
  publicCategories: () => http<Category[]>("/api/categories"),
  createCategory: (data: Partial<Category>) =>
    http<Category>("/api/admin/categories", { method: "POST", json: data }),
  updateCategory: (id: number, data: Partial<Category>) =>
    http<Category>(`/api/admin/categories/${id}`, { method: "PUT", json: data }),
  deleteCategory: (id: number) =>
    http<{ ok: boolean }>(`/api/admin/categories/${id}`, { method: "DELETE" }),

  // stories
  listStories: () => http<Story[]>("/api/admin/stories"),
  getStory: (id: number) => http<StoryDetail>(`/api/admin/stories/${id}`),
  createStory: (data: StoryWriteIn) =>
    http<StoryDetail>("/api/admin/stories", { method: "POST", json: data }),
  updateStory: (id: number, data: StoryWriteIn) =>
    http<StoryDetail>(`/api/admin/stories/${id}`, { method: "PUT", json: data }),
  deleteStory: (id: number) =>
    http<{ ok: boolean }>(`/api/admin/stories/${id}`, { method: "DELETE" }),

  // chapters
  listChapters: (storyId: number) =>
    http<Chapter[]>(`/api/admin/stories/${storyId}/chapters`),
  createChapter: (storyId: number, data: ChapterWriteIn) =>
    http<Chapter>(`/api/admin/stories/${storyId}/chapters`, {
      method: "POST",
      json: data,
    }),
  updateChapter: (id: number, data: ChapterWriteIn) =>
    http<Chapter>(`/api/admin/chapters/${id}`, { method: "PUT", json: data }),
  deleteChapter: (id: number) =>
    http<{ ok: boolean }>(`/api/admin/chapters/${id}`, { method: "DELETE" }),

  // upload
  uploadCover: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`${API_URL}/api/admin/upload/cover`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: fd,
    });
    if (!r.ok) throw new Error("Upload thất bại");
    return (await r.json()) as { url: string; filename: string; size: number };
  },
  uploadAudio: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`${API_URL}/api/admin/upload/audio`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: fd,
    });
    if (!r.ok) throw new Error("Upload thất bại");
    return (await r.json()) as { url: string; filename: string; size: number };
  },

  // users
  listUsers: () => http<AdminUser[]>("/api/admin/users"),
};

export type StoryWriteIn = {
  slug: string;
  title: string;
  author: string;
  cover_url: string;
  description: string;
  duration_label: string;
  listens: number;
  status: string;
  state: string;
  tags: string[];
  genre_slugs: string[];
  is_featured: boolean;
};

export type ChapterWriteIn = {
  index: number;
  title: string;
  duration: string;
  audio_url: string;
  is_vip: boolean;
};

export function buildAbsoluteUrl(u: string): string {
  if (!u) return "";
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  return `${API_URL}${u.startsWith("/") ? "" : "/"}${u}`;
}
