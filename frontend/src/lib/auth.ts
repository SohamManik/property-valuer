import type { UserOut } from './types'

const TOKEN_KEY = 'pv_auth_token'
const USER_KEY = 'pv_auth_user'
export const AUTH_CHANGE_EVENT = 'pv-auth-change'

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser(): UserOut | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserOut) : null
  } catch {
    return null
  }
}

export function setStoredAuth(token: string, user: UserOut): void {
  window.localStorage.setItem(TOKEN_KEY, token)
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function clearStoredAuth(): void {
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}
