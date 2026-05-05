"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import StoryForm from "@/components/StoryForm";
import { api, StoryWriteIn } from "@/lib/api";

export default function NewStoryPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(v: StoryWriteIn) {
    setError(null);
    setSubmitting(true);
    try {
      const created = await api.createStory(v);
      router.replace(`/stories/edit?id=${created.id}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lỗi");
      setSubmitting(false);
    }
  }

  return (
    <AdminShell>
      <div className="max-w-6xl">
        <Link href="/stories" className="text-sm text-[color:var(--muted)] hover:text-white inline-flex items-center gap-1 mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Quay lại
        </Link>
        <h1 className="text-2xl font-bold mb-4">Tạo truyện mới</h1>
        {error && (
          <div className="card border-[color:var(--danger)] mb-4 text-[color:var(--danger)]">
            {error}
          </div>
        )}
        <StoryForm onSubmit={onSubmit} submitting={submitting} submitLabel="Tạo truyện" />
      </div>
    </AdminShell>
  );
}
