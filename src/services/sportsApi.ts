import axios from 'axios';

// Using TheSportsDB API for free sports data
const SPORTS_DB_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/3';

// Alternative free sports APIs (commented out)
// const FOOTBALL_DATA_BASE_URL = 'https://api.football-data.org/v4';
// const API_FOOTBALL_BASE_URL = 'https://v3.football.api-sports.io';

export interface SportsMatch {
  idEvent: string;
  strEvent: string;
  strLeague: string;
  strHomeTeam: string;
  strAwayTeam: string;
  intHomeScore?: string;
  intAwayScore?: string;
  dateEvent: string;
  strTime: string;
  strStatus: string;
  strThumb?: string;
  strVenue?: string;
}

export interface SportsTeam {
  idTeam: string;
  strTeam: string;
  strTeamBadge: string;
  strLeague: string;
  strStadium: string;
}

// Transform SportsDB match data to ContentItem format
export const transformMatchToContentItem = (match: SportsMatch): any => {
  const homeScore = match.intHomeScore ? parseInt(match.intHomeScore) : null;
  const awayScore = match.intAwayScore ? parseInt(match.intAwayScore) : null;

  let status = 'Scheduled';
  if (match.strStatus === 'FT') status = 'Finished';
  else if (match.strStatus === 'HT') status = 'Half Time';
  else if (match.strStatus === 'NS') status = 'Not Started';
  else if (match.strStatus && match.strStatus !== 'NS') status = 'Live';

  const score = homeScore !== null && awayScore !== null ? `${homeScore}-${awayScore}` : 'vs';

  return {
    title: `${match.strHomeTeam} ${score} ${match.strAwayTeam}`,
    genre: match.strLeague,
    rating: status === 'Live' ? '🔴 LIVE' : status === 'Finished' ? 'FT' : '⏰',
    duration: match.strTime || 'TBD',
    type: 'Match',
    image: match.strThumb || 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400',
    id: parseInt(match.idEvent)
  };
};

// Get live matches from various leagues
export const getLiveMatches = async (): Promise<SportsMatch[]> => {
  try {
    const leagues = ['4328', '4331', '4332', '4334', '4335']; // Premier League, La Liga, Bundesliga, Serie A, Ligue 1
    const allMatches: SportsMatch[] = [];

    for (const leagueId of leagues) {
      try {
        const response = await axios.get(`${SPORTS_DB_BASE_URL}/eventsseason.php?id=${leagueId}`, {
          timeout: 10000
        });

        if (response.data && response.data.events) {
          // Filter for recent and upcoming matches
          const recentMatches = response.data.events
            .filter((match: SportsMatch) => {
              const matchDate = new Date(match.dateEvent);
              const now = new Date();
              const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
              const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

              return matchDate >= weekAgo && matchDate <= weekAhead;
            })
            .slice(0, 2); // Take 2 matches per league

          allMatches.push(...recentMatches);
        }
      } catch (error) {
        console.warn(`Error fetching matches for league ${leagueId}:`, error);
        continue;
      }
    }

    // Sort by date and time
    return allMatches.sort((a, b) => {
      const dateA = new Date(`${a.dateEvent}T${a.strTime || '00:00'}`);
      const dateB = new Date(`${b.dateEvent}T${b.strTime || '00:00'}`);
      return dateA.getTime() - dateB.getTime();
    });

  } catch (error) {
    console.error('Error fetching live matches:', error);
    return [];
  }
};

// Get popular football leagues
export const getPopularLeagues = async () => {
  try {
    const response = await axios.get(`${SPORTS_DB_BASE_URL}/all_leagues.php`, {
      timeout: 10000
    });

    if (response.data && response.data.leagues) {
      return response.data.leagues
        .filter((league: any) => ['English Premier League', 'Spanish La Liga', 'German Bundesliga', 'Italian Serie A', 'French Ligue 1'].includes(league.strLeague))
        .map((league: any) => ({
          id: league.idLeague,
          name: league.strLeague,
          sport: league.strSport
        }));
    }

    return [];
  } catch (error) {
    console.error('Error fetching leagues:', error);
    return [];
  }
};

// Get matches for a specific league
export const getLeagueMatches = async (leagueId: string): Promise<SportsMatch[]> => {
  try {
    const response = await axios.get(`${SPORTS_DB_BASE_URL}/eventsseason.php?id=${leagueId}`, {
      timeout: 10000
    });

    if (response.data && response.data.events) {
      return response.data.events.slice(0, 10); // Return first 10 matches
    }

    return [];
  } catch (error) {
    console.error('Error fetching league matches:', error);
    return [];
  }
};
