"use client";

import { useMemo, useState } from "react";
import { apiPost } from "@/lib/api";
import { useRouter } from "next/navigation";

type QuestionType = "boolean" | "input" | "checkbox";

type NewQuestion = {
  type: QuestionType;
  text: string;
  options?: string[];
};

function typeLabel(t: QuestionType) {
  if (t === "boolean") return "True / False";
  if (t === "input") return "Short answer";
  if (t === "checkbox") return "Multiple choice";
  return t;
}

export default function CreateQuizPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<NewQuestion[]>([
    { type: "boolean", text: "" },
  ]);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    const titleOk = title.trim().length > 0;

    const questionsOk =
      questions.length > 0 &&
      questions.every((q) => q.text.trim().length > 0) &&
      questions.every((q) => {
        if (q.type !== "checkbox") return true;
        const opts = q.options || [];
        const filtered = opts.map((x) => x.trim()).filter(Boolean);
        return filtered.length >= 2;
      });

    return titleOk && questionsOk && !loading;
  }, [title, questions, loading]);

  function addQuestion() {
    setQuestions((prev) => [...prev, { type: "boolean", text: "" }]);
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  function updateQuestion(index: number, patch: Partial<NewQuestion>) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  async function submit() {
    try {
      setError(null);
      setToast(null);
      setLoading(true);

      const payload = {
        title: title.trim(),
        questions: questions.map((q) => ({
          type: q.type,
          text: q.text.trim(),
          options:
            q.type === "checkbox"
              ? (q.options || []).map((x) => x.trim()).filter(Boolean)
              : undefined,
        })),
      };

      await apiPost<{ ok: boolean; quiz: { id: string } }>("/quizzes", payload);

      // ✅ toast before redirect
      setToast("✅ Quiz created!");
      setLoading(false);

      // Small delay so user actually sees it
      setTimeout(() => {
        router.push("/quizzes"); // ✅ redirect to quizzes list
        router.refresh();
      }, 900);
    } catch (e: any) {
      setError(e?.message || "Failed to create quiz");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Toast */}
      {toast && (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="text-sm font-semibold text-emerald-800">{toast}</div>
          <div className="mt-1 text-xs text-emerald-700">
            Redirecting to quizzes…
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Create quiz
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Build a quiz by adding questions. Supported types: Boolean, Input,
          Checkbox.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="text-sm font-semibold text-red-800">
            Something went wrong
          </div>
          <div className="mt-1 text-sm text-red-700">{error}</div>
        </div>
      )}

      <div className="space-y-5">
        {/* Title card */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="mb-2 text-sm font-medium text-zinc-800">
            Quiz title
          </div>

          <input
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. JavaScript Basics"
            disabled={loading}
          />

          <p className="mt-2 text-xs text-zinc-500">
            Tip: short titles look better in the quiz list.
          </p>
        </div>

        {/* Questions header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold text-zinc-900">Questions</div>
            <div className="text-sm text-zinc-600">
              {questions.length} question(s)
            </div>
          </div>

          <button
            onClick={addQuestion}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
            type="button"
            disabled={loading}
          >
            + Add question
          </button>
        </div>

        {/* Questions list */}
        <div className="space-y-4">
          {questions.map((q, i) => {
            const isOnlyOne = questions.length === 1;

            return (
              <div
                key={i}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
              >
                {/* Question header */}
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-zinc-500">
                      Question {i + 1}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700">
                        {typeLabel(q.type)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeQuestion(i)}
                    disabled={isOnlyOne || loading}
                    className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
                    title={
                      isOnlyOne
                        ? "At least 1 question is required"
                        : "Remove question"
                    }
                  >
                    Remove
                  </button>
                </div>

                {/* Question type */}
                <div className="mb-4">
                  <div className="mb-2 text-sm font-medium text-zinc-800">
                    Type
                  </div>

                  <select
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 disabled:opacity-60"
                    value={q.type}
                    onChange={(e) => {
                      const nextType = e.target.value as QuestionType;

                      updateQuestion(i, {
                        type: nextType,
                        options: nextType === "checkbox" ? ["", ""] : undefined,
                      });
                    }}
                    disabled={loading}
                  >
                    <option value="boolean">Boolean (True/False)</option>
                    <option value="input">Input (Short answer)</option>
                    <option value="checkbox">Checkbox (Multiple choice)</option>
                  </select>

                  <p className="mt-2 text-xs text-zinc-500">
                    This quiz is preview-only (not solvable).
                  </p>
                </div>

                {/* Question text */}
                <div className="mb-4">
                  <div className="mb-2 text-sm font-medium text-zinc-800">
                    Question text
                  </div>

                  <input
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 disabled:opacity-60"
                    value={q.text}
                    onChange={(e) =>
                      updateQuestion(i, { text: e.target.value })
                    }
                    placeholder="e.g. Is Node.js a backend runtime?"
                    disabled={loading}
                  />
                </div>

                {/* Checkbox options */}
                {q.type === "checkbox" && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-sm font-medium text-zinc-800">
                        Options
                      </div>

                      <button
                        type="button"
                        className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
                        onClick={() => {
                          const options = [...(q.options || [])];
                          options.push("");
                          updateQuestion(i, { options });
                        }}
                        disabled={loading}
                      >
                        + Add option
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(q.options || []).map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400 disabled:opacity-60"
                            value={opt}
                            onChange={(e) => {
                              const options = [...(q.options || [])];
                              options[idx] = e.target.value;
                              updateQuestion(i, { options });
                            }}
                            placeholder={`Option ${idx + 1}`}
                            disabled={loading}
                          />

                          <button
                            type="button"
                            className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
                            onClick={() => {
                              const options = (q.options || []).filter(
                                (_, k) => k !== idx
                              );
                              updateQuestion(i, { options });
                            }}
                            disabled={(q.options || []).length <= 2 || loading}
                            title={
                              (q.options || []).length <= 2
                                ? "At least 2 options are required"
                                : "Remove option"
                            }
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    <p className="mt-2 text-xs text-zinc-500">
                      Minimum: 2 non-empty options.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-zinc-600">
            {canSubmit ? (
              <span className="text-zinc-700">✅ Ready to create your quiz</span>
            ) : (
              <span>
                Fill title + all questions (checkbox needs at least 2 options)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
          >
            {loading ? "Creating..." : "Create quiz"}
          </button>
        </div>
      </div>
    </div>
  );
}