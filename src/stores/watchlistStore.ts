import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WatchlistItem, WatchHistoryItem, UserRating } from '../types'

interface WatchlistState {
    watchlist: WatchlistItem[]
    history: WatchHistoryItem[]
    ratings: UserRating[]

    isInWatchlist: (userId: string, videoId: string) => boolean
    addToWatchlist: (userId: string, videoId: string) => void
    removeFromWatchlist: (userId: string, videoId: string) => void
    toggleWatchlist: (userId: string, videoId: string) => void

    addToHistory: (userId: string, videoId: string, progressTime?: number, completed?: boolean) => void
    getWatchProgress: (userId: string, videoId: string) => WatchHistoryItem | null
    clearHistory: (userId: string) => void

    rateVideo: (userId: string, videoId: string, rating: number) => void
    getUserRating: (userId: string, videoId: string) => number | null

    getWatchStats: (userId: string) => { totalWatched: number; completed: number; totalMinutes: number; watchlistCount: number }
    getUserWatchlist: (userId: string) => WatchlistItem[]
    getUserHistory: (userId: string) => WatchHistoryItem[]
}

export const useWatchlistStore = create<WatchlistState>()(
    persist(
        (set, get) => ({
            watchlist: [],
            history: [],
            ratings: [],

            isInWatchlist: (userId, videoId) => {
                return get().watchlist.some(item => item.userId === userId && item.videoId === videoId)
            },

            addToWatchlist: (userId, videoId) => {
                if (get().isInWatchlist(userId, videoId)) return
                const newItem: WatchlistItem = {
                    id: `wl-${Date.now()}`,
                    userId,
                    videoId,
                    addedAt: new Date().toISOString()
                }
                set(state => ({ watchlist: [...state.watchlist, newItem] }))
            },

            removeFromWatchlist: (userId, videoId) => {
                set(state => ({
                    watchlist: state.watchlist.filter(item => !(item.userId === userId && item.videoId === videoId))
                }))
            },

            toggleWatchlist: (userId, videoId) => {
                const { isInWatchlist, addToWatchlist, removeFromWatchlist } = get()
                if (isInWatchlist(userId, videoId)) {
                    removeFromWatchlist(userId, videoId)
                } else {
                    addToWatchlist(userId, videoId)
                }
            },

            addToHistory: (userId, videoId, progressTime = 0, completed = false) => {
                const { history } = get()
                const existingIndex = history.findIndex(item => item.userId === userId && item.videoId === videoId)

                const newItem: WatchHistoryItem = {
                    id: `hist-${Date.now()}`,
                    userId,
                    videoId,
                    watchedAt: new Date().toISOString(),
                    progressTime,
                    completed
                }

                if (existingIndex !== -1) {
                    set(state => {
                        const updated = [...state.history]
                        updated[existingIndex] = { ...newItem, id: state.history[existingIndex].id }
                        return { history: updated }
                    })
                } else {
                    set(state => ({ history: [...state.history, newItem] }))
                }
            },

            getWatchProgress: (userId, videoId) => {
                return get().history.find(item => item.userId === userId && item.videoId === videoId) || null
            },

            clearHistory: (userId) => {
                set(state => ({ history: state.history.filter(item => item.userId !== userId) }))
            },

            rateVideo: (userId, videoId, rating) => {
                const { ratings } = get()
                const existingIndex = ratings.findIndex(r => r.userId === userId && r.videoId === videoId)

                const newRating: UserRating = {
                    id: `rating-${Date.now()}`,
                    userId,
                    videoId,
                    rating,
                    ratedAt: new Date().toISOString()
                }

                if (existingIndex !== -1) {
                    set(state => {
                        const updated = [...state.ratings]
                        updated[existingIndex] = newRating
                        return { ratings: updated }
                    })
                } else {
                    set(state => ({ ratings: [...state.ratings, newRating] }))
                }
            },

            getUserRating: (userId, videoId) => {
                const found = get().ratings.find(r => r.userId === userId && r.videoId === videoId)
                return found ? found.rating : null
            },

            getWatchStats: (userId) => {
                const { watchlist, history } = get()
                const userHistory = history.filter(h => h.userId === userId)
                const userWatchlist = watchlist.filter(w => w.userId === userId)

                return {
                    totalWatched: userHistory.length,
                    completed: userHistory.filter(h => h.completed).length,
                    totalMinutes: Math.round(userHistory.reduce((acc, h) => acc + h.progressTime, 0)),
                    watchlistCount: userWatchlist.length
                }
            },

            getUserWatchlist: (userId) => {
                return get().watchlist.filter(item => item.userId === userId)
            },

            getUserHistory: (userId) => {
                return get().history.filter(item => item.userId === userId)
            }
        }),
        {
            name: 'mochahid_watchlist'
        }
    )
)
