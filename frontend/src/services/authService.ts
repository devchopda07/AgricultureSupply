const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

type LoginResponse = {
  success: boolean;
  message: string;
  data?: {
    token: string;
    role: "admin" | "farmer" | "buyer" | "logistics";
    user: {
      user_id: number;
      email: string;
      name?: string;
      role: string;
      reference_id: number | null;
      is_active?: boolean;
      created_at?: string;
    };
  };
};

type AuthUser = NonNullable<LoginResponse["data"]>["user"];

type RegisterResponse = {
  success: boolean;
  message: string;
  data?: {
    user_id: number;
    email: string;
    role: string;
    reference_id: number | null;
    is_active?: boolean;
    created_at?: string;
  };
};

const TOKEN_KEY = "agri_jwt";
const ROLE_KEY = "agri_role";
const USER_KEY = "agri_user";

const isBrowser = () => typeof window !== "undefined";

export function getStoredToken() {
  if (!isBrowser()) return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredRole() {
  if (!isBrowser()) return null;
  return sessionStorage.getItem(ROLE_KEY);
}

export function getStoredUser() {
  if (!isBrowser()) return null;
  const value = sessionStorage.getItem(USER_KEY);
  if (!value) return null;

  try {
    return JSON.parse(value) as AuthUser;
  } catch {
    return null;
  }
}

export function setSessionAuth(token: string, role: string, user?: AuthUser) {
  if (!isBrowser()) return;
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(ROLE_KEY, role);
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSessionAuth() {
  if (!isBrowser()) return;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ROLE_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getAuthHeader() {
  const token = getStoredToken();
  if (!token) return {};
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const body = (await res.json().catch(() => ({}))) as LoginResponse;

  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Login failed");
  }

  const { token, role, user } = body.data;
  setSessionAuth(token, role, user);
  return body.data;
}

export async function register(payload: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = (await res.json().catch(() => ({}))) as RegisterResponse;

  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Registration failed");
  }

  return body.data;
}

