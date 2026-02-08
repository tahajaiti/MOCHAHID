export type VideoType = 'FILM' | 'SERIES' | 'DOCUMENTARY'

export interface User {
    id: string
    username: string
    email: string
    password: string
    avatarUrl?: string
    createdAt: string
}

export interface Category {
    id: string
    name: string
    slug: string
}

export interface Video {
    id: string
    title: string
    description: string
    thumbnailUrl: string
    trailerUrl: string
    duration: number
    releaseYear: number
    type: VideoType
    categoryId: string
    rating: number
    director: string
    cast: string[]
    views: number
    featured?: boolean
}

export interface WatchlistItem {
    id: string
    userId: string
    videoId: string
    addedAt: string
}

export interface WatchHistoryItem {
    id: string
    userId: string
    videoId: string
    watchedAt: string
    progressTime: number
    completed: boolean
}

export interface UserRating {
    id: string
    userId: string
    videoId: string
    rating: number
    ratedAt: string
}

export interface AuthState {
    user: User | null
    isAuthenticated: boolean
}

export interface FilterState {
    type: VideoType | 'ALL'
    categoryId: string | 'ALL'
    sortBy: 'recent' | 'rating' | 'views'
    searchQuery: string
}

export type Theme = 'dark' | 'light'
