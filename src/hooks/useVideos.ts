import { useMemo, useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { videos as initialVideos } from '../data/videos'
import { categories } from '../data/categories'
import type { Video, FilterState, VideoType, UserRating } from '../types'

const VIDEOS_KEY = 'streamix_videos'
const RATINGS_KEY = 'streamix_ratings'

export function useVideos() {
    const [videos] = useLocalStorage<Video[]>(VIDEOS_KEY, initialVideos)
    const [ratings, setRatings] = useLocalStorage<UserRating[]>(RATINGS_KEY, [])

    const getVideoById = useCallback((id: string): Video | undefined => {
        return videos.find(v => v.id === id)
    }, [videos])

    const getFeaturedVideos = useMemo(() => {
        return videos.filter(v => v.featured).slice(0, 5)
    }, [videos])

    const filterVideos = useCallback((filters: FilterState): Video[] => {
        let filtered = [...videos]

        if (filters.type !== 'ALL') {
            filtered = filtered.filter(v => v.type === filters.type)
        }

        if (filters.categoryId !== 'ALL') {
            filtered = filtered.filter(v => v.categoryId === filters.categoryId)
        }

        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase()
            filtered = filtered.filter(v =>
                v.title.toLowerCase().includes(query) ||
                v.description.toLowerCase().includes(query) ||
                v.director.toLowerCase().includes(query) ||
                v.cast.some(c => c.toLowerCase().includes(query))
            )
        }

        switch (filters.sortBy) {
            case 'recent':
                filtered.sort((a, b) => b.releaseYear - a.releaseYear)
                break
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating)
                break
            case 'views':
                filtered.sort((a, b) => b.views - a.views)
                break
        }

        return filtered
    }, [videos])

    const getSimilarVideos = useCallback((video: Video, limit = 6): Video[] => {
        return videos
            .filter(v => v.id !== video.id && (v.categoryId === video.categoryId || v.type === video.type))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit)
    }, [videos])

    const getVideosByType = useCallback((type: VideoType): Video[] => {
        return videos.filter(v => v.type === type)
    }, [videos])

    const searchSuggestions = useCallback((query: string, limit = 5): Video[] => {
        if (!query.trim()) return []
        const q = query.toLowerCase()
        return videos
            .filter(v => v.title.toLowerCase().includes(q))
            .slice(0, limit)
    }, [videos])

    const rateVideo = useCallback((userId: string, videoId: string, rating: number) => {
        setRatings(prev => {
            const existing = prev.findIndex(r => r.userId === userId && r.videoId === videoId)
            const newRating: UserRating = {
                id: `rating-${Date.now()}`,
                userId,
                videoId,
                rating,
                ratedAt: new Date().toISOString()
            }
            if (existing !== -1) {
                const updated = [...prev]
                updated[existing] = newRating
                return updated
            }
            return [...prev, newRating]
        })
    }, [setRatings])

    const getUserRating = useCallback((userId: string, videoId: string): number | null => {
        const found = ratings.find(r => r.userId === userId && r.videoId === videoId)
        return found ? found.rating : null
    }, [ratings])

    return {
        videos,
        categories,
        getVideoById,
        getFeaturedVideos,
        filterVideos,
        getSimilarVideos,
        getVideosByType,
        searchSuggestions,
        rateVideo,
        getUserRating
    }
}
