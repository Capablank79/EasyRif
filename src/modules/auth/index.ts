import { ensureDefaultOrganization } from "@/modules/organizations";
import { registerOnUserCreated } from "@/platform/auth";

registerOnUserCreated(async (db, user) => {
  await ensureDefaultOrganization(db, user.id, user.name ?? "");
});

export {
  getSessionUser,
  requireOrganizationContext,
  requireUser,
  type SessionUser,
} from "./session";
export {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  validateLogin,
  validateNewPassword,
  validateRegistration,
  validateResetRequestEmail,
  type FieldErrors,
  type ResetPasswordErrors,
} from "./validation";
