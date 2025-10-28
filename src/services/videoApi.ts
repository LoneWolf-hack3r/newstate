import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/football';
const VIDEO_API_ACCESS_TOKEN = 'MjQ2OTU2XzE3NjEyODU2MDNfY2VhMzliNmUzMGY1ODI3ZDE3ZDZmMGU0ZWU0OTM0NDE1MjczZDFmOQ==';
const VIDEO_API_EMBED_TOKEN = 'MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==';

export interface FootballHighlight {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  duration: string;
  league: string;
  teams: string;
  date: string;
  embedUrl: string;
}

export interface MatchReview {
  id: string;
  title: string;
  description: string;
  league: string;
  teams: string;
  date: string;
  score: string;
  highlights: string[];
  keyMoments: string[];
  thumbnail: string;
}

export const getFootballHighlights = async (): Promise<FootballHighlight[]> => {
  try {
    // Fetch football highlights from our backend proxy
    const response = await axios.get(`${API_BASE_URL}/highlights`);

    // Transform the API response to match our interface
    const highlights: FootballHighlight[] = response.data.highlights.map((item: any) => ({
      id: item.id.toString(),
      title: item.title || 'Football Highlight',
      description: item.description || 'Watch this exciting football moment',
      thumbnail: item.thumbnail || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=225&fit=crop&crop=center',
      videoUrl: item.videoUrl || `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=${VIDEO_API_EMBED_TOKEN}`,
      duration: item.duration || '5:00',
      league: item.league || 'Football League',
      teams: item.teams || 'Teams',
      date: item.date || new Date().toISOString().split('T')[0],
      embedUrl: item.embedUrl || `https://player.vimeo.com/video/76979871?h=${VIDEO_API_EMBED_TOKEN}`
    }));

    return highlights;
  } catch (error) {
    console.error('Error fetching football highlights:', error);
    // Return empty array instead of mock data
    return [];
  }
};

export const getLiveMatches = async () => {
  try {
    // Fetch live matches from our backend proxy
    const response = await axios.get(`${API_BASE_URL}/matches`);

    // Transform the API response
    const liveMatches = response.data.liveMatches.map((match: any) => ({
      id: match.id.toString(),
      league: match.league || 'Football League',
      homeTeam: match.homeTeam || 'Home Team',
      awayTeam: match.awayTeam || 'Away Team',
      homeScore: match.homeScore || 0,
      awayScore: match.awayScore || 0,
      minute: match.minute || 0,
      status: match.status || 'LIVE',
      stadium: match.stadium || 'Stadium',
      viewers: match.viewers || Math.floor(Math.random() * 1000000) + 500000, // Mock viewers count
      channel: match.channel || 'Live Stream',
      videoUrl: match.streamUrl || `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=${VIDEO_API_EMBED_TOKEN}`,
      isLive: true
    }));

    return liveMatches;
  } catch (error) {
    console.error('Error fetching live matches:', error);
    // Return empty array instead of mock data
    return [];
  }
};

export const getUpcomingMatches = async () => {
  try {
    // Fetch upcoming fixtures from Livescore API
    const response = await axios.get(`${API_BASE_URL}/fixtures`);

    // Transform the API response
    const upcomingMatches = response.data.fixtures?.slice(0, 6).map((fixture: any) => ({
      id: fixture.id.toString(),
      league: fixture.league || 'Football League',
      homeTeam: fixture.home_team || 'Home Team',
      awayTeam: fixture.away_team || 'Away Team',
      date: fixture.date || new Date().toISOString().split('T')[0],
      time: fixture.time || 'TBD',
      stadium: fixture.stadium || 'Stadium',
      channel: fixture.channel || 'Live Stream',
      status: 'UPCOMING',
      round: fixture.round || 'Regular Season',
      country: fixture.country || 'Unknown'
    })) || [];

    return upcomingMatches;
  } catch (error) {
    console.error('Error fetching upcoming matches:', error);
    // Return empty array instead of mock data
    return [];
  }
};

export const getMatchReviews = async (): Promise<MatchReview[]> => {
  try {
    // Fetch recent events from TheSportsDB API
    const response = await axios.get('http://localhost:5000/api/sportsdb/eventspastleague.php', {
      params: { id: 4328 } // Premier League ID
    });

    // Also fetch some additional data for variety
    const response2 = await axios.get('http://localhost:5000/api/sportsdb/eventspastleague.php', {
      params: { id: 4335 } // La Liga ID
    });

    const allEvents = [...(response.data.events || []), ...(response2.data.events || [])];

    // Transform to match reviews
    const reviews: MatchReview[] = allEvents.slice(0, 8).map((event: any) => ({
      id: event.idEvent,
      title: `${event.strEvent} - Match Review`,
      description: `Review of the ${event.strEvent} match featuring key moments and highlights.`,
      league: event.strLeague,
      teams: event.strEvent,
      date: event.dateEvent,
      score: event.intHomeScore && event.intAwayScore ? `${event.intHomeScore}-${event.intAwayScore}` : 'TBD',
      highlights: [
        'Match highlights compilation',
        'Key goals and saves',
        'Player performances',
        'Manager reactions'
      ],
      keyMoments: [
        'Opening goal',
        'Key substitutions',
        'Controversial decisions',
        'Match-winning moment'
      ],
      thumbnail: event.strThumb || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=225&fit=crop&crop=center'
    }));

    return reviews;
  } catch (error) {
    console.error('Error fetching match reviews:', error);
    // Return mock data if API fails
    return [
      {
        id: 'review-1',
        title: 'Manchester City vs Liverpool - Premier League Review',
        description: 'Comprehensive review of this thrilling Premier League encounter with all the key moments.',
        league: 'Premier League',
        teams: 'Manchester City vs Liverpool',
        date: '2024-01-14',
        score: '2-1',
        highlights: ['Opening goal by Salah', 'Haaland brace', 'Late drama'],
        keyMoments: ['Early Liverpool lead', 'City comeback', 'Injury time winner'],
        thumbnail: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=225&fit=crop&crop=center'
      },
      {
        id: 'review-2',
        title: 'Real Madrid vs Barcelona - La Liga Review',
        description: 'El Clasico analysis with tactical breakdown and player ratings.',
        league: 'La Liga',
        teams: 'Real Madrid vs Barcelona',
        date: '2024-01-13',
        score: '1-1',
        highlights: ['Benzema screamer', 'Messi free kick', 'Dramatic equalizer'],
        keyMoments: ['Controversial penalty', 'Red card incident', 'Stoppage time draw'],
        thumbnail: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=225&fit=crop&crop=center'
      }
    ];
  }
};
