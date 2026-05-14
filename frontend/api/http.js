const DEFAULT_BASE_URL = "http://localhost:8080";
const TOKEN_KEY = "CIVICCONNECT_TOKEN";
const USER_KEY = "CIVICCONNECT_USER";

export function getApiBaseUrl() {
  const saved = localStorage.getItem("CIVICCONNECT_API_BASE_URL");
  return saved?.trim() ? saved.trim() : DEFAULT_BASE_URL;
}

/** @deprecated use getApiBaseUrl */
export function baseUrl() {
  return getApiBaseUrl();
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function readErrorMessage(res) {
  const text = await res.text();
  if (!text) return `HTTP ${res.status}`;
  try {
    const j = JSON.parse(text);
    if (typeof j.error === "string") return j.error;
    if (j.fields && typeof j.fields === "object") {
      return Object.entries(j.fields)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; ");
    }
    if (typeof j.message === "string") return j.message;
  } catch {
    /* not JSON */
  }
  return text;
}

/**
 * @param {string} path
 * @param {RequestInit & { json?: object }} [options]
 */
export async function apiFetch(path, options = {}) {
  const { json, ...fetchOpts } = options;
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(fetchOpts.headers);

  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const body = json !== undefined ? JSON.stringify(json) : fetchOpts.body;

  const res = await fetch(url, {
    ...fetchOpts,
    headers,
    body,
  });

  if (!res.ok) {
    const msg = await readErrorMessage(res);
    throw new Error(msg);
  }

  if (res.status === 204) {
    return null;
  }

  const ct = res.headers.get("content-type");
  if (ct && ct.includes("application/json")) {
    return res.json();
  }

  return res.text();
}

export function register(body) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    json: body,
  });
}

export function login(body) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    json: body,
  });
}

export function listComplaints() {
  return apiFetch("/api/complaints");
}

export function getComplaint(id) {
  return apiFetch(`/api/complaints/${id}`);
}

export function createComplaint(body) {
  return apiFetch("/api/complaints", {
    method: "POST",
    json: body,
  });
}

export function updateComplaintStatus(id, status) {
  return apiFetch(`/api/complaints/${id}/status`, {
    method: "PATCH",
    json: { status },
  });
}

export function deleteComplaint(id) {
  return apiFetch(`/api/complaints/${id}`, {
    method: "DELETE",
  });
}

export async function ping() {
  const res = await fetch(`${getApiBaseUrl()}/api/health`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
