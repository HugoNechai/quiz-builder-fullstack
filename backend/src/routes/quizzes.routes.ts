import { Router } from "express";
import { prisma } from "../prisma";

export const quizzesRouter = Router();

// --------------------
// POST /quizzes
// Create a new quiz
// --------------------
quizzesRouter.post("/quizzes", async (req, res) => {
  try {
    const { title, questions } = req.body;

    // Basic validation
    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        ok: false,
        error: "Quiz title is required and must be a string",
      });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        ok: false,
        error: "Questions must be a non-empty array",
      });
    }

    const allowedTypes = ["boolean", "input", "checkbox"];

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];

      if (!q || typeof q !== "object") {
        return res.status(400).json({
          ok: false,
          error: `Question #${i + 1} must be an object`,
        });
      }

      const { type, text, options } = q;

      if (!type || typeof type !== "string") {
        return res.status(400).json({
          ok: false,
          error: `Question #${i + 1}: "type" is required`,
        });
      }

      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          ok: false,
          error: `Question #${i + 1}: invalid type "${type}". Allowed: ${allowedTypes.join(
            ", "
          )}`,
        });
      }

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({
          ok: false,
          error: `Question #${i + 1}: "text" is required`,
        });
      }

      // Checkbox requires options (array of strings)
      if (type === "checkbox") {
        if (!Array.isArray(options) || options.length < 2) {
          return res.status(400).json({
            ok: false,
            error: `Question #${i + 1}: checkbox questions require "options" array (min 2 items)`,
          });
        }

        const allStrings = options.every((x: any) => typeof x === "string");
        if (!allStrings) {
          return res.status(400).json({
            ok: false,
            error: `Question #${i + 1}: all checkbox options must be strings`,
          });
        }
      }
    }

    // Create quiz + questions
    const quiz = await prisma.quiz.create({
      data: {
        title: title.trim(),
        questions: {
          create: questions.map((q: any) => ({
            type: q.type,
            text: q.text,
            options:
              q.type === "checkbox" ? JSON.stringify(q.options ?? []) : null,
          })),
        },
      },
      include: {
        questions: true,
      },
    });

    return res.status(201).json({
      ok: true,
      quiz,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      error: "Internal server error",
    });
  }
});

// --------------------
// GET /quizzes
// List all quizzes (title + questions count)
// --------------------
quizzesRouter.get("/quizzes", async (_req, res) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        questions: true,
      },
    });

    const result = quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      questionsCount: q.questions.length,
      createdAt: q.createdAt,
    }));

    return res.json({ ok: true, quizzes: result });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      error: "Internal server error",
    });
  }
});

// --------------------
// GET /quizzes/:id
// Get full quiz details
// --------------------
quizzesRouter.get("/quizzes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!quiz) {
      return res.status(404).json({
        ok: false,
        error: "Quiz not found",
      });
    }

    // Convert checkbox options from JSON string -> array
    const normalizedQuiz = {
      ...quiz,
      questions: quiz.questions.map((q) => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : null,
      })),
    };

    return res.json({ ok: true, quiz: normalizedQuiz });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      error: "Internal server error",
    });
  }
});

// --------------------
// DELETE /quizzes/:id
// Delete quiz
// --------------------
quizzesRouter.delete("/quizzes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Check exists first
    const existing = await prisma.quiz.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: "Quiz not found",
      });
    }

    await prisma.quiz.delete({
      where: { id },
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      ok: false,
      error: "Internal server error",
    });
  }
});