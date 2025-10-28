import axios from 'axios';

// Using VidSrc API for free movie streaming
const VIDSRC_BASE_URL = 'https://vidsrc.me/embed';
const VIDSRC_API_BASE = 'https://vidsrc.me/api';

// Alternative free streaming APIs (commented out for now)
// const EMBEDSOUP_BASE_URL = 'https://www.embedsu.com';
// const VIDSRC_PRO_BASE_URL = 'https://vidsrc.pro/embed';

export interface StreamingSource {
  name: string;
  url: string;
  quality: string;
  isWorking: boolean;
}

export interface MovieStreamingData {
  id: number;
  title: string;
  year: number;
  imdbId?: string;
  sources: StreamingSource[];
  trailerUrl?: string;
}

// Get streaming URL from VidSrc
export const getVidSrcStreamingUrl = async (imdbId: string, season?: number, episode?: number): Promise<string | null> => {
  try {
    // VidSrc uses IMDB ID for embedding
    let embedUrl = `${VIDSRC_BASE_URL}/movie/${imdbId}`;

    if (season && episode) {
      embedUrl = `${VIDSRC_BASE_URL}/tv/${imdbId}/${season}-${episode}`;
    }

    // Test if the URL is accessible
    const response = await axios.head(embedUrl, { timeout: 5000 });
    return response.status === 200 ? embedUrl : null;
  } catch (error) {
    console.warn('VidSrc streaming URL not available:', error);
    return null;
  }
};

// Get multiple streaming sources for redundancy
export const getMovieStreamingSources = async (imdbId: string): Promise<StreamingSource[]> => {
  const sources: StreamingSource[] = [];

  try {
    // Primary source: VidSrc
    const vidSrcUrl = await getVidSrcStreamingUrl(imdbId);
    if (vidSrcUrl) {
      sources.push({
        name: 'VidSrc',
        url: vidSrcUrl,
        quality: 'HD',
        isWorking: true
      });
    }

    // Add more sources here if available
    // For now, we'll focus on VidSrc as it's one of the most reliable free options

  } catch (error) {
    console.error('Error fetching streaming sources:', error);
  }

  return sources;
};

// Get streaming data for a movie
export const getMovieStreamingData = async (tmdbId: number, title: string, year: number, imdbId?: string): Promise<MovieStreamingData | null> => {
  try {
    // If we don't have IMDB ID, try to get it from TMDB
    let finalImdbId = imdbId;

    if (!finalImdbId) {
      // We would need to fetch TMDB movie details to get IMDB ID
      // For now, we'll assume it's passed in or return null
      console.warn('IMDB ID required for streaming');
      return null;
    }

    const sources = await getMovieStreamingSources(finalImdbId);

    if (sources.length === 0) {
      return null;
    }

    return {
      id: tmdbId,
      title,
      year,
      imdbId: finalImdbId,
      sources,
      trailerUrl: undefined // Will be set separately if available
    };
  } catch (error) {
    console.error('Error getting movie streaming data:', error);
    return null;
  }
};

// Check if a movie has streaming availability
export const checkMovieStreamingAvailability = async (imdbId: string): Promise<boolean> => {
  try {
    const sources = await getMovieStreamingSources(imdbId);
    return sources.length > 0;
  } catch (error) {
    console.error('Error checking streaming availability:', error);
    return false;
  }
};

// Get streaming URL for TV shows
export const getTVStreamingUrl = async (imdbId: string, season: number, episode: number): Promise<string | null> => {
  try {
    const embedUrl = `${VIDSRC_BASE_URL}/tv/${imdbId}/${season}-${episode}`;

    const response = await axios.head(embedUrl, { timeout: 5000 });
    return response.status === 200 ? embedUrl : null;
  } catch (error) {
    console.warn('TV streaming URL not available:', error);
    return null;
  }
};
