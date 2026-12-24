import { validateUserData } from "../calculations/engine"
import type { UserData } from "../calculations/types"

export type Theme = "light" | "dark"

const USER_KEY = "life-in-numbers:user"
const THEME_KEY = "life-in-numbers:theme"

// Storage can throw (private mode, blocked cookies). The app works without it.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Nothing to do: the value just won't be remembered.
  }
}

export function loadUser(): UserData | null {
  try {
    const saved = JSON.parse(read(USER_KEY) ?? "null")
    if (!saved || typeof saved.birthDate !== "string") return null
    const sleep = Number(saved.sleepHours)
    const user: UserData = {
      name: typeof saved.name === "string" ? saved.name : "",
      birthDate: saved.birthDate,
      birthTime: typeof saved.birthTime === "string" ? saved.birthTime : "",
      sleepHours: sleep >= 3 && sleep <= 14 ? sleep : 7.5,
    }
    return validateUserData(user) ? null : user
  } catch {
    return null
  }
}

export const saveUser = (user: UserData | null) => write(USER_KEY, user && JSON.stringify(user))
export const loadTheme = (): Theme => (read(THEME_KEY) === "light" ? "light" : "dark")
export const saveTheme = (theme: Theme) => write(THEME_KEY, theme)
