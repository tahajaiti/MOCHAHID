import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'

interface AuthState {
    users: User[]
    currentUser: User | null
    isAuthenticated: boolean
    login: (email: string, password: string) => { success: boolean; error?: string }
    register: (username: string, email: string, password: string) => { success: boolean; error?: string }
    logout: () => void
    updateUser: (updates: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            users: [],
            currentUser: null,
            isAuthenticated: false,

            login: (email, password) => {
                const { users } = get()
                const user = users.find(u => u.email === email && u.password === password)
                if (user) {
                    set({ currentUser: user, isAuthenticated: true })
                    return { success: true }
                }
                return { success: false, error: 'Invalid email or password' }
            },

            register: (username, email, password) => {
                const { users } = get()
                if (users.some(u => u.email === email)) {
                    return { success: false, error: 'Email already registered' }
                }
                if (users.some(u => u.username === username)) {
                    return { success: false, error: 'Username already taken' }
                }

                const newUser: User = {
                    id: `user-${Date.now()}`,
                    username,
                    email,
                    password,
                    createdAt: new Date().toISOString()
                }
                set(state => ({
                    users: [...state.users, newUser],
                    currentUser: newUser,
                    isAuthenticated: true
                }))
                return { success: true }
            },

            logout: () => {
                set({ currentUser: null, isAuthenticated: false })
            },

            updateUser: (updates) => {
                const { currentUser, users } = get()
                if (!currentUser) return
                const updated = { ...currentUser, ...updates }
                set({
                    currentUser: updated,
                    users: users.map(u => u.id === currentUser.id ? updated : u)
                })
            }
        }),
        {
            name: 'mochahid_auth'
        }
    )
)
