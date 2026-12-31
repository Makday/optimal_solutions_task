type ValidationError = { loc: (string | number)[]; msg: string };

export class ApiError extends Error {
  fieldErrors: Record<string, string>;

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

type Options = {
  method?: string;
  accountId?: number;
  body?: unknown;
  signal?: AbortSignal;
};

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", accountId, body, signal } = options;

  const headers: Record<string, string> = {};
  if (accountId !== undefined) headers["X-Account-Id"] = String(accountId);
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 422 && Array.isArray(data?.detail)) {
    const fieldErrors: Record<string, string> = {};
    for (const { loc, msg } of data.detail as ValidationError[]) {
      fieldErrors[String(loc.at(-1))] = msg;
    }
    throw new ApiError("Please check the form", fieldErrors);
  }

  throw new ApiError(data?.detail ?? `Request failed (${response.status})`);
}
