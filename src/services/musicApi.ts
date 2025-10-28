import axios from 'axios';

const LASTFM_BASE_URL = 'https://ws.audioscrobbler.com/2.0/';
const LASTFM_API_KEY = import.meta.env.VITE_LASTFM_API_KEY || 'your_lastfm_api_key_here';

export interface MusicTrack {
  name: string;
  artist: string;
  album: string;
  image: string;
  duration?: string;
  listeners?: string;
  playcount?: string;
}

export interface MusicAlbum {
  name: string;
  artist: string;
  image: string;
  tracks?: MusicTrack[];
}

const lastfmApi = axios.create({
  baseURL: LASTFM_BASE_URL,
  params: {
    api_key: LASTFM_API_KEY,
    format: 'json'
  },
});

export const searchTracks = async (query: string): Promise<MusicTrack[]> => {
  try {
    const response = await lastfmApi.get('', {
      params: {
        method: 'track.search',
        track: query,
        limit: 20
      }
    });

    const tracks = response.data.results.trackmatches.track || [];

    return tracks.map((track: any) => ({
      name: track.name,
      artist: track.artist,
      album: track.album || 'Unknown Album',
      image: track.image?.find((img: any) => img.size === 'large')?.['#text'] ||
             track.image?.find((img: any) => img.size === 'medium')?.['#text'] ||
             track.image?.[0]?.['#text'] ||
             'https://via.placeholder.com/400x400?text=No+Image',
      duration: track.duration || '3:00',
      listeners: track.listeners,
      playcount: track.playcount
    }));
  } catch (error) {
    console.error('Error searching tracks:', error);
    return [];
  }
};

export const getTopTracks = async (): Promise<MusicTrack[]> => {
  try {
    const response = await lastfmApi.get('', {
      params: {
        method: 'chart.getTopTracks',
        limit: 20
      }
    });

    const tracks = response.data.tracks.track || [];

    return tracks.map((track: any) => ({
      name: track.name,
      artist: track.artist.name,
      album: track.album?.name || 'Unknown Album',
      image: track.image?.find((img: any) => img.size === 'large')?.['#text'] ||
             track.image?.find((img: any) => img.size === 'medium')?.['#text'] ||
             track.image?.[0]?.['#text'] ||
             'https://via.placeholder.com/400x400?text=No+Image',
      duration: '3:00', // Default duration
      listeners: track.listeners?.['#text'] || track.listeners,
      playcount: track.playcount?.['#text'] || track.playcount
    }));
  } catch (error) {
    console.error('Error fetching top tracks:', error);
    return [];
  }
};

export const getTrackInfo = async (artist: string, track: string): Promise<MusicTrack | null> => {
  try {
    const response = await lastfmApi.get('', {
      params: {
        method: 'track.getInfo',
        artist,
        track
      }
    });

    const trackData = response.data.track;

    return {
      name: trackData.name,
      artist: trackData.artist.name,
      album: trackData.album?.title || 'Unknown Album',
      image: trackData.album?.image?.find((img: any) => img.size === 'large')?.['#text'] ||
             trackData.album?.image?.find((img: any) => img.size === 'medium')?.['#text'] ||
             trackData.album?.image?.[0]?.['#text'] ||
             'https://via.placeholder.com/400x400?text=No+Image',
      duration: trackData.duration ? `${Math.floor(parseInt(trackData.duration) / 60000)}:${((parseInt(trackData.duration) % 60000) / 1000).toFixed(0).padStart(2, '0')}` : '3:00',
      listeners: trackData.listeners,
      playcount: trackData.playcount
    };
  } catch (error) {
    console.error('Error fetching track info:', error);
    return null;
  }
};

// Fallback function to get popular tracks with album art
export const getPopularMusicTracks = async (): Promise<MusicTrack[]> => {
  try {
    // Try to get top tracks first
    const topTracks = await getTopTracks();
    if (topTracks.length > 0) {
      return topTracks.slice(0, 6);
    }

    // Fallback to searching for popular songs
    const popularSearches = ['blinding lights', 'watermelon sugar', 'levitating', 'good 4 u', 'stay', 'peaches'];
    const tracks: MusicTrack[] = [];

    for (const search of popularSearches) {
      const results = await searchTracks(search);
      if (results.length > 0) {
        tracks.push(results[0]);
      }
      if (tracks.length >= 6) break;
    }

    return tracks;
  } catch (error) {
    console.error('Error fetching popular music tracks:', error);
    return [];
  }
};
