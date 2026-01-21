type Question = {
  id: string;
  type: "boolean" | "input" | "checkbox";
  text: string;
  options: string[] | null;
};

type Quiz = {
  id: string;
  title: string;
  createdAt: string;
  questions: Question[];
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

function questionTypeLabel(t: Question["type"]) {
  if (t === "boolean") return "True / False";
  if (t === "input") return "Short answer";
  if (t === "checkbox") return "Multiple choice";
  return t;
}

export default async function QuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  const res = await fetch(`${API_URL}/quizzes/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-lg font-semibold text-red-800">Quiz not found</h1>
          <p className="mt-1 text-sm text-red-700">
            This quiz does not exist or was deleted.
          </p>
        </div>
      </div>
    );
  }

  const data: { ok: boolean; quiz: Quiz } = await res.json();
  const quiz = data.quiz;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          {quiz.title}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
          <span className="rounded-full border border-zinc-200 bg-white px-3 py-1">
            Created: {formatDate(quiz.createdAt)}
          </span>

          <span className="rounded-full border border-zinc-200 bg-white px-3 py-1">
            Questions: {quiz.questions.length}
          </span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {quiz.questions.map((q, idx) => (
          <div
            key={q.id}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-zinc-500">
                  Question {idx + 1}
                </div>
                <div className="mt-1 text-base font-semibold text-zinc-900">
                  {q.text}
                </div>
              </div>

              <div className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700">
                {questionTypeLabel(q.type)}
              </div>
            </div>

            {/* Render preview (read-only) */}
            {q.type === "boolean" && (
              <div className="flex flex-wrap gap-3 text-sm text-zinc-700">
                <label className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
                  <input type="radio" disabled />
                  True
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
                  <input type="radio" disabled />
                  False
                </label>
              </div>
            )}

            {q.type === "input" && (
              <input
                disabled
                placeholder="Short answer..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700"
              />
            )}

            {q.type === "checkbox" && (
              <div className="space-y-2 text-sm text-zinc-700">
                {(q.options || []).map((opt, i) => (
                  <label
                    key={i}
                    className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2"
                  >
                    <input type="checkbox" disabled />
                    {opt}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}