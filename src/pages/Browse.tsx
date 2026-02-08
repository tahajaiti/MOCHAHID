import { useState, useMemo } from 'react'
import { useVideos } from '../hooks'
import { VideoGrid, FilterBar } from '../components/ui'
import type { FilterState } from '../types'

export function Browse() {
    const { filterVideos } = useVideos()
    const [filters, setFilters] = useState<FilterState>({
        type: 'ALL',
        categoryId: 'ALL',
        sortBy: 'views',
        searchQuery: ''
    })

    const filteredVideos = useMemo(() => filterVideos(filters), [filterVideos, filters])

    return (
        <div className="container mx-auto px-4 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <h1 className="text-2xl font-bold text-white">Browse</h1>
                <FilterBar filters={filters} onChange={setFilters} />
            </div>

            <VideoGrid
                videos={filteredVideos}
                emptyMessage="No videos match your filters"
            />
        </div>
    )
}
