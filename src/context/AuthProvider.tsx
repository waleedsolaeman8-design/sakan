import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { User } from '../types'
import { api } from '../lib/api'
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api
      .get<User>('/auth/me')
      .then((res) => {
        localStorage.setItem('user', JSON.stringify(res.data))
        setUser(res.data)
      })
      .catch(() => {})
  }, [])
  function login(token: string, newUser: User) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(newUser))
    setUser(newUser)
  }
    function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }
    function updateUser(newUser: User) {
    localStorage.setItem('user', JSON.stringify(newUser))
    setUser(newUser)
  }
      return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}