const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const PASSWORD_SPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return "Email is required";
  if (trimmed.length > 254) return "Email must be 254 characters or fewer";
  if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address (e.g. name@company.com)";
  if (trimmed.startsWith(".") || trimmed.includes("..")) return "Please enter a valid email address";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password must be at most 128 characters";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must include at least one number";
  if (!PASSWORD_SPECIAL.test(password)) return "Password must include at least one special character (!@#$%...)";
  return null;
}

export function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: "", color: "" };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (PASSWORD_SPECIAL.test(password)) score++;

  if (score <= 2) return { score, label: "Weak", color: "bg-red-400" };
  if (score <= 4) return { score, label: "Fair", color: "bg-amber-400" };
  if (score <= 5) return { score, label: "Good", color: "bg-emerald/70" };
  return { score, label: "Strong", color: "bg-emerald" };
}
