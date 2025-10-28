import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

// You'll need to replace this with your actual TMDB API key
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'c34a8b3b8685d223303f74ea2f0e2b16';
// You'll need to get a free OMDB API key from http://www.omdbapi.com/
const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY || 'your_omdb_api_key_here';

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
  runtime?: number;
  genres?: { id: number; name: string }[];
  production_companies?: { id: number; name: string; logo_path?: string }[];
  budget?: number;
  revenue?: number;
  status?: string;
  tagline?: string;
}

export interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  origin_country: string[];
  original_language: string;
  original_name: string;
  popularity: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  genres?: { id: number; name: string }[];
  production_companies?: { id: number; name: string; logo_path?: string }[];
  status?: string;
  type?: string;
}

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

const tmdbApi = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

const omdbApi = axios.create({
  baseURL: OMDB_BASE_URL,
  params: {
    apikey: OMDB_API_KEY,
  },
});

export const getTrendingMovies = async (): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>('/trending/movie/week');
    return response.data.results.slice(0, 5); // Get top 5 trending movies
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
};

export const getTrendingTVShows = async (): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>('/trending/tv/week');
    return response.data.results.slice(0, 5); // Get top 5 trending TV shows
  } catch (error) {
    console.error('Error fetching trending TV shows:', error);
    return [];
  }
};

export const getPopularMovies = async (): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>('/movie/popular');
    return response.data.results.slice(0, 10);
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    return [];
  }
};

export const getPopularTVShows = async (): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>('/tv/popular');
    return response.data.results.slice(0, 10);
  } catch (error) {
    console.error('Error fetching popular TV shows:', error);
    return [];
  }
};

export const getMovieDetails = async (id: number): Promise<TMDBMovie | null> => {
  try {
    const response = await tmdbApi.get<TMDBMovie>(`/movie/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    return null;
  }
};

export const getTVShowDetails = async (id: number): Promise<TMDBTVShow | null> => {
  try {
    const response = await tmdbApi.get<TMDBTVShow>(`/tv/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching TV show details:', error);
    return null;
  }
};

export const getImageUrl = (path: string, size: 'w300' | 'w400' | 'w780' | 'w1280' | 'original' = 'w1280'): string => {
  return `${TMDB_IMAGE_BASE_URL}${size}${path}`;
};

export const getGenres = async (): Promise<{ id: number; name: string }[]> => {
  try {
    const response = await tmdbApi.get('/genre/movie/list');
    return response.data.genres;
  } catch (error) {
    console.error('Error fetching genres:', error);
    return [];
  }
};

export const getMovieVideos = async (id: number): Promise<any[]> => {
  try {
    const response = await tmdbApi.get(`/movie/${id}/videos`);
    // Include videos from multiple sources: YouTube, Vimeo, Dailymotion, etc.
    const videos = response.data.results.filter((video: any) =>
      ['YouTube', 'Vimeo', 'Dailymotion'].includes(video.site)
    );

    // Sort by priority: Trailer > Teaser > Clip > Featurette > Opening Credits > Other
    const priorityOrder = ['Trailer', 'Teaser', 'Clip', 'Featurette', 'Opening Credits'];
    videos.sort((a: any, b: any) => {
      const aIndex = priorityOrder.indexOf(a.type);
      const bIndex = priorityOrder.indexOf(b.type);
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });

    return videos;
  } catch (error) {
    console.error('Error fetching movie videos:', error);
    return [];
  }
};

export const getTVShowVideos = async (id: number): Promise<any[]> => {
  try {
    const response = await tmdbApi.get(`/tv/${id}/videos`);
    // Include videos from multiple sources: YouTube, Vimeo, Dailymotion, etc.
    const videos = response.data.results.filter((video: any) =>
      ['YouTube', 'Vimeo', 'Dailymotion'].includes(video.site)
    );

    // Sort by priority: Trailer > Teaser > Clip > Featurette > Opening Credits > Other
    const priorityOrder = ['Trailer', 'Teaser', 'Clip', 'Featurette', 'Opening Credits'];
    videos.sort((a: any, b: any) => {
      const aIndex = priorityOrder.indexOf(a.type);
      const bIndex = priorityOrder.indexOf(b.type);
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });

    return videos;
  } catch (error) {
    console.error('Error fetching TV show videos:', error);
    return [];
  }
};

export const getSimilarMovies = async (id: number): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>(`/movie/${id}/similar`);
    return response.data.results.slice(0, 4);
  } catch (error) {
    console.error('Error fetching similar movies:', error);
    return [];
  }
};

export const getSimilarTVShows = async (id: number): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>(`/tv/${id}/similar`);
    return response.data.results.slice(0, 4);
  } catch (error) {
    console.error('Error fetching similar TV shows:', error);
    return [];
  }
};

export const getMovieRecommendations = async (id: number): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>(`/movie/${id}/recommendations`);
    return response.data.results.slice(0, 4);
  } catch (error) {
    console.error('Error fetching movie recommendations:', error);
    return [];
  }
};

export const getTVShowRecommendations = async (id: number): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>(`/tv/${id}/recommendations`);
    return response.data.results.slice(0, 4);
  } catch (error) {
    console.error('Error fetching TV show recommendations:', error);
    return [];
  }
};

export const searchMovies = async (query: string): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>('/search/movie', {
      params: { query }
    });
    return response.data.results.slice(0, 20);
  } catch (error) {
    console.error('Error searching movies:', error);
    return [];
  }
};

export const searchTVShows = async (query: string): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>('/search/tv', {
      params: { query }
    });
    return response.data.results.slice(0, 20);
  } catch (error) {
    console.error('Error searching TV shows:', error);
    return [];
  }
};

export const searchMulti = async (query: string): Promise<(TMDBMovie | TMDBTVShow)[]> => {
  try {
    const response = await tmdbApi.get('/search/multi', {
      params: { query }
    });
    return response.data.results.slice(0, 20);
  } catch (error) {
    console.error('Error searching multi:', error);
    return [];
  }
};

export const getMoviesByGenre = async (genreId: number): Promise<TMDBMovie[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBMovie>>('/discover/movie', {
      params: {
        with_genres: genreId,
        sort_by: 'popularity.desc'
      }
    });
    return response.data.results.slice(0, 20);
  } catch (error) {
    console.error('Error fetching movies by genre:', error);
    return [];
  }
};

export const getTVShowsByGenre = async (genreId: number): Promise<TMDBTVShow[]> => {
  try {
    const response = await tmdbApi.get<TMDBResponse<TMDBTVShow>>('/discover/tv', {
      params: {
        with_genres: genreId,
        sort_by: 'popularity.desc'
      }
    });
    return response.data.results.slice(0, 20);
  } catch (error) {
    console.error('Error fetching TV shows by genre:', error);
    return [];
  }
};

// OMDB API functions for additional movie data and streaming availability
export interface OMDBMovie {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: Array<{
    Source: string;
    Value: string;
  }>;
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: string;
}

export const getOMDBMovieDetails = async (imdbId: string): Promise<OMDBMovie | null> => {
  try {
    const response = await omdbApi.get('', {
      params: { i: imdbId }
    });
    return response.data.Response === 'True' ? response.data : null;
  } catch (error) {
    console.error('Error fetching OMDB movie details:', error);
    return null;
  }
};

export const searchOMDBMovies = async (query: string): Promise<OMDBMovie[]> => {
  try {
    const response = await omdbApi.get('', {
      params: { s: query, type: 'movie' }
    });
    return response.data.Response === 'True' ? response.data.Search || [] : [];
  } catch (error) {
    console.error('Error searching OMDB movies:', error);
    return [];
  }
};
