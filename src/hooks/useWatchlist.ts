import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { WatchlistItem, WatchHistoryItem } from '../types'

const WATCHLIST_KEY = 'streamix_watchlist'
const HISTORY_KEY = 'streamix_history'

export function useWatchlist(userId: string | null) {
    const [watchlist, setWatchlist] = useLocalStorage<WatchlistItem[]>(WATCHLIST_KEY, [])
    const [history, setHistory] = useLocalStorage<WatchHistoryItem[]>(HISTORY_KEY, [])

    const userWatchlist = useMemo(() => {
        if (!userId) return []
        return watchlist.filter(item => item.userId === userId)
    }, [watchlist, userId])

    const userHistory = useMemo(() => {
        if (!userId) return []
        return history.filter(item => item.userId === userId)
    }, [history, userId])

    const isInWatchlist = useCallback((videoId: string): boolean => {
        if (!userId) return false
        return watchlist.some(item => item.userId === userId && item.videoId === videoId)
    }, [watchlist, userId])

    const addToWatchlist = useCallback((videoId: string) => {
        if (!userId) return
        if (isInWatchlist(videoId)) return

        const newItem: WatchlistItem = {
            id: `wl-${Date.now()}`,
            userId,
            videoId,
            addedAt: new Date().toISOString()
        }
        setWatchlist(prev => [...prev, newItem])
    }, [userId, isInWatchlist, setWatchlist])

    const removeFromWatchlist = useCallback((videoId: string) => {
        if (!userId) return
        setWatchlist(prev => prev.filter(item => !(item.userId === userId && item.videoId === videoId)))
    }, [userId, setWatchlist])

    const toggleWatchlist = useCallback((videoId: string) => {
        if (isInWatchlist(videoId)) {
            removeFromWatchlist(videoId)
        } else {
            addToWatchlist(videoId)
        }
    }, [isInWatchlist, addToWatchlist, removeFromWatchlist])

    const addToHistory = useCallback((videoId: string, progressTime: number = 0, completed: boolean = false) => {
        if (!userId) return

        const existingIndex = history.findIndex(
            item => item.userId === userId && item.videoId === videoId
        )

        const newItem: WatchHistoryItem = {
            id: `hist-${Date.now()}`,
            userId,
            videoId,
            watchedAt: new Date().toISOString(),
            progressTime,
            completed
        }

        if (existingIndex !== -1) {
            setHistory(prev => {
                const updated = [...prev]
                updated[existingIndex] = { ...newItem, id: prev[existingIndex].id }
                return updated
            })
        } else {
            setHistory(prev => [...prev, newItem])
        }
    }, [userId, history, setHistory])

    const getWatchProgress = useCallback((videoId: string): WatchHistoryItem | null => {
        if (!userId) return null
        return history.find(item => item.userId === userId && item.videoId === videoId) || null
    }, [history, userId])

    const clearHistory = useCallback(() => {
        if (!userId) return
        setHistory(prev => prev.filter(item => item.userId !== userId))
    }, [userId, setHistory])

    const watchStats = useMemo(() => {
        const completed = userHistory.filter(h => h.completed).length
        const totalTime = userHistory.reduce((acc, h) => acc + h.progressTime, 0)
        return {
            totalWatched: userHistory.length,
            completed,
            totalMinutes: Math.round(totalTime),
            watchlistCount: userWatchlist.length
        }
    }, [userHistory, userWatchlist])

    return {
        watchlist: userWatchlist,
        history: userHistory,
        isInWatchlist,
        addToWatchlist,
        removeFromWatchlist,
        toggleWatchlist,
        addToHistory,
        getWatchProgress,
        clearHistory,
        watchStats
    }
}
