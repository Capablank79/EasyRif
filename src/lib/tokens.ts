import { createHash } from "node:crypto";

export const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export const hashValue = (v: string) =>
  createHash("sha256").update(v).digest("hex");
