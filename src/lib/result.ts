// Structured result for server actions (PRD §12).
export type ActionState = {
  ok: boolean;
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialState: ActionState = { ok: false };

export function fail(code: string, message: string, fieldErrors?: ActionState["fieldErrors"]): ActionState {
  return { ok: false, code, message, fieldErrors };
}

export class DomainError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Maps a thrown error to a user-facing state; unexpected errors stay generic (no stack to client). */
export function toState(e: unknown): ActionState {
  if (e instanceof DomainError) return fail(e.code, e.message);
  console.error("[action] unexpected error", e);
  return fail("INTERNAL", "Une erreur est survenue. Réessayez dans un instant.");
}
