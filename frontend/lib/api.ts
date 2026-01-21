const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function parseJsonOrThrow(res: Response, method: string, path: string) {
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`${method} ${path} failed (${res.status}): ${text}`);
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "GET",
    cache: "no-store",
  });

  return parseJsonOrThrow(res, "GET", path) as Promise<T>;
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return parseJsonOrThrow(res, "POST", path) as Promise<T>;
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "DELETE",
  });

  return parseJsonOrThrow(res, "DELETE", path) as Promise<T>;
}