import { getMovieVideos, getTVShowVideos } from '../services/tmdbApi';
import { getMovieStreamingData, getTVStreamingUrl } from '../services/streamingApi';

export interface VideoData {
  site: string;
  key: string;
}

export interface StreamingData {
  type: 'trailer' | 'full';
  url: string;
  title: string;
  isLive?: boolean;
}

export const createEmbedUrl = (video: VideoData): string | null => {
  switch (video.site) {
    case 'YouTube':
      return `https://www.youtube.com/embed/${video.key}?autoplay=1&mute=1&loop=1&playlist=${video.key}&controls=0&showinfo=0&rel=0`;
    case 'Vimeo':
      return `https://player.vimeo.com/video/${video.key}?autoplay=1&muted=1&loop=1&background=1&controls=0`;
    case 'Dailymotion':
      return `https://www.dailymotion.com/embed/video/${video.key}?autoplay=1&mute=1&loop=1&controls=0&ui-start-screen-info=false&ui-logo=false`;
    default:
      return null;
  }
};

export const getVideoUrl = async (id: number, type: 'movie' | 'tv'): Promise<string | undefined> => {
  try {
    const videos = type === 'movie' ? await getMovieVideos(id) : await getTVShowVideos(id);
    if (videos.length > 0) {
      const embedUrl = createEmbedUrl(videos[0]);
      return embedUrl || undefined;
    }
  } catch (error) {
    console.warn(`Failed to fetch video for ${type} ${id}:`, error);
  }
  return undefined;
};

// Get streaming data for full movie or trailer
export const getStreamingData = async (
  id: number,
  type: 'movie' | 'tv',
  contentType: 'trailer' | 'full' = 'trailer',
  title?: string,
  year?: number,
  imdbId?: string,
  season?: number,
  episode?: number
): Promise<StreamingData | null> => {
  try {
    if (contentType === 'trailer') {
      // Get trailer URL
      const trailerUrl = await getVideoUrl(id, type);
      if (trailerUrl) {
        return {
          type: 'trailer',
          url: trailerUrl,
          title: `${title || 'Content'} - Trailer`,
          isLive: false
        };
      }
    } else if (contentType === 'full') {
      // Get full movie streaming URL
      if (type === 'movie' && imdbId && title && year !== undefined) {
        const streamingData = await getMovieStreamingData(id, title, year, imdbId);
        if (streamingData && streamingData.sources.length > 0) {
          return {
            type: 'full',
            url: streamingData.sources[0].url,
            title: streamingData.title,
            isLive: false
          };
        }
      } else if (type === 'tv' && imdbId && season && episode) {
        const streamingUrl = await getTVStreamingUrl(imdbId, season, episode);
        if (streamingUrl) {
          return {
            type: 'full',
            url: streamingUrl,
            title: `${title || 'TV Show'} - S${season}E${episode}`,
            isLive: false
          };
        }
      }
    }
  } catch (error) {
    console.warn(`Failed to get streaming data for ${type} ${id}:`, error);
  }
  return null;
};

// Check if full streaming is available for a movie
export const checkStreamingAvailability = async (imdbId: string): Promise<boolean> => {
  try {
    const streamingData = await getMovieStreamingData(0, '', 0, imdbId);
    return streamingData !== null && streamingData.sources.length > 0;
  } catch (error) {
    console.warn('Failed to check streaming availability:', error);
    return false;
  }
};
