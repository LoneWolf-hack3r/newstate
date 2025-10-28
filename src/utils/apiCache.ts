interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

export class APICache {
  private static instance: APICache;
  private cache: Map<string, CacheEntry<any>> = new Map();
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes
  private readonly maxCacheSize = 100; // Maximum number of cached entries

  static getInstance(): APICache {
    if (!APICache.instance) {
      APICache.instance = new APICache();
    }
    return APICache.instance;
  }

  private constructor() {
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // Get cache statistics
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }

  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));

    if (keysToDelete.length > 0) {
      console.log(`Cleaned up ${keysToDelete.length} expired cache entries`);
    }
  }
}

// Cache key generators for different data types
export const cacheKeys = {
  trendingMovies: (timeWindow: string = 'week') => `trending_movies_${timeWindow}`,
  trendingTVShows: (timeWindow: string = 'week') => `trending_tv_${timeWindow}`,
  popularMovies: () => 'popular_movies',
  popularTVShows: () => 'popular_tv',
  movieDetails: (id: number) => `movie_details_${id}`,
  tvDetails: (id: number) => `tv_details_${id}`,
  movieVideos: (id: number) => `movie_videos_${id}`,
  tvVideos: (id: number) => `tv_videos_${id}`,
  genres: () => 'genres',
  searchMovies: (query: string) => `search_movies_${query.toLowerCase()}`,
  searchTVShows: (query: string) => `search_tv_${query.toLowerCase()}`,
  searchMulti: (query: string) => `search_multi_${query.toLowerCase()}`,
  moviesByGenre: (genreId: number) => `movies_genre_${genreId}`,
  tvByGenre: (genreId: number) => `tv_genre_${genreId}`,
  liveMatches: () => 'live_matches',
  leagueMatches: (leagueId: string) => `league_matches_${leagueId}`,
  topTracks: () => 'top_tracks',
  trackInfo: (artist: string, track: string) => `track_info_${artist.toLowerCase()}_${track.toLowerCase()}`,
  footballHighlights: () => 'football_highlights',
  matchReviews: () => 'match_reviews'
};

export const apiCache = APICache.getInstance();
