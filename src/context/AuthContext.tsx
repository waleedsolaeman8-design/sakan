import { createContext } from 'react'
import type { User } from '../types'
export type AuthContextValue = {
  user: User | null
  login: (token: string, user: User) => void
  logout: () => void
  updateUser: (user: User) => void
}
export const AuthContext = createContext<AuthContextValue | null>(null)