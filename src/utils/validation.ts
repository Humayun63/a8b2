import { UserRole, type TSignupPayload } from "../modules/auth/auth.interface";

export const validateSignupPayload = (payload: TSignupPayload) => {
  const { name, email, password, role } = payload;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return false;
  }

  if (role && ![UserRole.ATTENDEE, UserRole.ORGANIZER].includes(role)) {
    return false;
  }

  return true;
};
