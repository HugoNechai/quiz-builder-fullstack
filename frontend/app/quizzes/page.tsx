"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiDelete, apiGet } from "@/lib/api";

type QuizItem = {
  id: string;
  title: string;
  questionsCount: number;
  createdAt: string;
};

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const quizzesCount = useMemo(() => quizzes.length, [quizzes]);

  async function load() {
    try {
      setError(null);
      setLoading(true);

      const data = await apiGet<{ ok: boolean; quizzes: QuizItem[] }>("/quizzes");
      setQuizzes(data.quizzes || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    const confirmed = confirm(`Delete quiz "${title}"?`);
    if (!confirmed) return;

    try {
      setDeletingId(id);
      await apiDelete(`/quizzes/${id}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
    } catch (e: any) {
      alert(e?.message || "Failed to delete quiz");
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Quizzes
        </h1>
        <p className="text-sm text-zinc-600">
          {loading ? "Loading..." : `${quizzesCount} quiz(es) available`}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
          Loading...
        </div>
      )}

      {!loading && !error && quizzes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-xl">
            🧩
          </div>
          <h2 className="text-lg font-semibold text-zinc-900">
            No quizzes yet
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Use the <b>Create</b> button in the top-right header to add one.
          </p>
        </div>
      )}

      {/* List */}
      {!loading && !error && quizzes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="group relative rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
            >
              <Link href={`/quizzes/${q.id}`} className="block pr-10">
                <h3 className="line-clamp-2 text-base font-semibold text-zinc-900">
                  {q.title}
                </h3>

                <p className="mt-2 text-xs text-zinc-500">
                  Created: {formatDate(q.createdAt)}
                </p>

                {/* ✅ Убрали "3Q" полностью */}
              </Link>

              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDelete(q.id, q.title);
                }}
                disabled={deletingId === q.id}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-zinc-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                title="Delete quiz"
              >
                {deletingId === q.id ? "…" : "✕"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}