import React, { useState, useEffect } from 'react';
import { Play, Calendar, Clock, MapPin, Users, Trophy, Zap, FileText, Star, Eye } from 'lucide-react';
import { getFootballHighlights, getLiveMatches, getMatchReviews, getUpcomingMatches, FootballHighlight, MatchReview } from '../services/videoApi';

const LiveSports = () => {
  const [liveMatches, setLiveMatches] = useState<any[]>([]);
  const [highlights, setHighlights] = useState<FootballHighlight[]>([]);
  const [matchReviews, setMatchReviews] = useState<MatchReview[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSportsData = async () => {
      try {
        setLoading(true);
        const [matches, footballHighlights, reviews, upcoming] = await Promise.all([
          getLiveMatches(),
          getFootballHighlights(),
          getMatchReviews(),
          getUpcomingMatches()
        ]);

        setLiveMatches(matches);
        setHighlights(footballHighlights);
        setMatchReviews(reviews);
        setUpcomingMatches(upcoming);
      } catch (error) {
        console.error('Error fetching sports data:', error);
        // Set some fallback data if API fails
        setLiveMatches([
          {
            id: 'live-1',
            league: 'Premier League',
            homeTeam: 'Manchester City',
            awayTeam: 'Liverpool',
            homeScore: 2,
            awayScore: 1,
            minute: 67,
            status: 'LIVE',
            stadium: 'Etihad Stadium',
            viewers: 1250000,
            channel: 'Sky Sports 1',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            isLive: true
          },
          {
            id: 'live-2',
            league: 'La Liga',
            homeTeam: 'Real Madrid',
            awayTeam: 'Barcelona',
            homeScore: 1,
            awayScore: 1,
            minute: 45,
            status: 'HT',
            stadium: 'Santiago Bernabéu',
            viewers: 980000,
            channel: 'Movistar La Liga',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            isLive: true
          }
        ]);
        setHighlights([
          {
            id: 'highlight-1',
            title: 'Manchester City vs Liverpool - Premier League Highlights',
            description: 'Watch the best moments from this thrilling Premier League clash',
            thumbnail: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=225&fit=crop&crop=center',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            duration: '5:32',
            league: 'Premier League',
            teams: 'Manchester City vs Liverpool',
            date: '2024-01-14',
            embedUrl: `https://player.vimeo.com/video/76979871?h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`
          },
          {
            id: 'highlight-2',
            title: 'Real Madrid vs Barcelona - La Liga Highlights',
            description: 'Epic El Clasico moments you won\'t want to miss',
            thumbnail: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=225&fit=crop&crop=center',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            duration: '4:18',
            league: 'La Liga',
            teams: 'Real Madrid vs Barcelona',
            date: '2024-01-13',
            embedUrl: `https://player.vimeo.com/video/76979871?h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`
          },
          {
            id: 'highlight-3',
            title: 'Bayern Munich vs PSG - Champions League Highlights',
            description: 'Champions League drama at its finest',
            thumbnail: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=400&h=225&fit=crop&crop=center',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            duration: '6:45',
            league: 'Champions League',
            teams: 'Bayern Munich vs PSG',
            date: '2024-01-12',
            embedUrl: `https://player.vimeo.com/video/76979871?h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`
          },
          {
            id: 'highlight-4',
            title: 'Arsenal vs Chelsea - Premier League Highlights',
            description: 'North London derby goals and saves',
            thumbnail: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=225&fit=crop&crop=center',
            videoUrl: `https://player.vimeo.com/video/76979871?autoplay=1&muted=1&loop=1&background=1&controls=0&h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`,
            duration: '3:52',
            league: 'Premier League',
            teams: 'Arsenal vs Chelsea',
            date: '2024-01-11',
            embedUrl: `https://player.vimeo.com/video/76979871?h=MjQ2OTU2XzE3NjEyODU2MDNfMzI3ZmU1MGU4NTVkZTk1ZDdlMDc3YWJjN2ExMWUxMDYzNGIxMTU1OQ==`
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSportsData();
  }, []);



  if (loading) {
    return (
      <section className="py-16 bg-black">
        <div className="container-custom">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-black">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Live Sports
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Watch your favorite teams compete in real-time with crystal-clear HD streaming
          </p>
        </div>

        <div className="space-y-12">
          {/* Live Matches */}
          {liveMatches.length > 0 && (
            <div>
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Live Now</h3>
                  <p className="text-gray-400">Currently streaming matches</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {liveMatches.map((match) => (
                  <div
                    key={match.id}
                    className="bg-gray-900/50 rounded-2xl p-6 hover:bg-gray-800/50 transition-colors duration-300 border border-gray-800"
                  >
                    <div className="space-y-4">
                      {/* League Badge and Status */}
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-red-600 text-white text-xs font-semibold rounded-full">
                          {match.league}
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="text-red-500 font-semibold text-sm">{match.status}</span>
                        </div>
                      </div>

                      {/* Teams and Score */}
                      <div className="text-center space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-center flex-1">
                            <h4 className="text-lg font-bold text-white mb-2">{match.homeTeam}</h4>
                            <div className="text-3xl font-black text-red-500">{match.homeScore}</div>
                          </div>
                          <div className="px-4">
                            <div className="text-sm text-gray-400 mb-1">VS</div>
                            <div className="text-xs text-gray-500">{match.minute}'</div>
                          </div>
                          <div className="text-center flex-1">
                            <h4 className="text-lg font-bold text-white mb-2">{match.awayTeam}</h4>
                            <div className="text-3xl font-black text-red-500">{match.awayScore}</div>
                          </div>
                        </div>
                      </div>

                      {/* Match Info */}
                      <div className="space-y-2 text-sm text-gray-400">
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4" />
                          <span>{match.stadium}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4" />
                          <span>{match.viewers.toLocaleString()} watching</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Trophy className="w-4 h-4" />
                          <span>{match.channel}</span>
                        </div>
                      </div>

                      {/* Watch Button */}
                      <button
                        onClick={() => window.dispatchEvent(new CustomEvent('streamContent', { detail: match }))}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                      >
                        <Play className="w-5 h-5 mr-2 fill-current" />
                        Watch Live
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Match Reviews */}
          {matchReviews.length > 0 && (
            <div>
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Match Reviews & Analysis</h3>
                  <p className="text-gray-400">In-depth reviews and tactical breakdowns</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {matchReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-gray-900/50 rounded-xl overflow-hidden hover:bg-gray-800/50 transition-colors duration-300 border border-gray-800 group cursor-pointer"
                    onClick={() => window.dispatchEvent(new CustomEvent('showReview', { detail: review }))}
                  >
                    <div className="relative aspect-video">
                      <img
                        src={review.thumbnail}
                        alt={review.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300"></div>

                      {/* Review Badge */}
                      <div className="absolute top-2 left-2 bg-purple-600 text-white text-xs px-2 py-1 rounded flex items-center">
                        <Star className="w-3 h-3 mr-1" />
                        REVIEW
                      </div>

                      {/* Score Badge */}
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {review.score}
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="text-white font-semibold text-sm mb-1 line-clamp-2">
                        {review.title}
                      </h4>
                      <p className="text-gray-400 text-xs mb-2">
                        {review.teams}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{review.league}</span>
                        <span>{new Date(review.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Football Highlights */}
          {highlights.length > 0 && (
            <div>
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Football Highlights</h3>
                  <p className="text-gray-400">Latest match highlights and goals</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {highlights.map((highlight) => (
                  <div
                    key={highlight.id}
                    className="bg-gray-900/50 rounded-xl overflow-hidden hover:bg-gray-800/50 transition-colors duration-300 border border-gray-800 group cursor-pointer"
                    onClick={() => window.dispatchEvent(new CustomEvent('streamContent', { detail: highlight }))}
                  >
                    <div className="relative aspect-video">
                      <img
                        src={highlight.thumbnail}
                        alt={highlight.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300"></div>

                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-200">
                          <Play className="w-6 h-6 text-black fill-current ml-1" />
                        </button>
                      </div>

                      {/* Duration Badge */}
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {highlight.duration}
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="text-white font-semibold text-sm mb-1 line-clamp-2">
                        {highlight.title}
                      </h4>
                      <p className="text-gray-400 text-xs mb-2">
                        {highlight.teams}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{highlight.league}</span>
                        <span>{new Date(highlight.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Matches */}
          <div>
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Coming Up</h3>
                <p className="text-gray-400">Upcoming matches to watch</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {upcomingMatches.map((match) => (
                <div
                  key={match.id}
                  className="bg-gray-900/50 rounded-2xl p-6 hover:bg-gray-800/50 transition-colors duration-300 border border-gray-800"
                >
                  <div className="space-y-4">
                    {/* League Badge and Time */}
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                        {match.league}
                      </span>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-400 text-sm">{match.time}</span>
                      </div>
                    </div>

                    {/* Teams */}
                    <div className="text-center space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="text-center flex-1">
                          <h4 className="text-lg font-bold text-white">{match.homeTeam}</h4>
                        </div>
                        <div className="px-4">
                          <div className="text-sm text-gray-400">VS</div>
                        </div>
                        <div className="text-center flex-1">
                          <h4 className="text-lg font-bold text-white">{match.awayTeam}</h4>
                        </div>
                      </div>
                    </div>

                    {/* Match Info */}
                    <div className="space-y-2 text-sm text-gray-400">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(match.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4" />
                        <span>{match.stadium}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Trophy className="w-4 h-4" />
                        <span>{match.channel}</span>
                      </div>
                    </div>

                    {/* View Details Button */}
                    <button
                      onClick={() => window.dispatchEvent(new CustomEvent('viewDetails', { detail: match }))}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                    >
                      <Eye className="w-5 h-5 mr-2" />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveSports;
