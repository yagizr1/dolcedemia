export const AUTH_COOKIE = "dolce_admin";
export const AUTH_TOKEN = "dolce-admin-session";
export const ADMIN_USER = "admin";
export const ADMIN_PASS = "admin";

export function credentialsOk(username, password) {
  return username === ADMIN_USER && password === ADMIN_PASS;
}

export function cookieValue(request) {
  return request.cookies.get(AUTH_COOKIE)?.value;
}

export function isAuthed(request) {
  return cookieValue(request) === AUTH_TOKEN;
}
