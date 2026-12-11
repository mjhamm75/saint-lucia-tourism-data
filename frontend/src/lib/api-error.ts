import type { RuleViolation } from "./types"

/** Thrown when the API answers with an error. `violations` is filled for a 422 (the Return breaks hard rules). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public violations: RuleViolation[] = [],
  ) {
    super(message)
  }
}
