import React, { useState, useEffect } from 'react';
import { X, Play, Download, Star, Clock, Calendar } from 'lucide-react';
import { getSimilarMovies, getSimilarTVShows, getMovieRecommendations, getTVShowRecommendations, getImageUrl, TMDBMovie, TMDBTVShow, getMovieDetails, getTVShowDetails, getMovieVideos, getTVShowVideos } from '../services/tmdbApi';
import { checkStreamingAvailability, getStreamingData } from '../utils/videoUtils';

interface DetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: any;
  onStream: (content: any) => void;
  onDownload: (content: any) => void;
}

const isMatch = (content: any): boolean => {
  return content && (content.homeTeam || content.awayTeam || content.league);
};

interface MatchDetails {
  id: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  time: string;
  stadium: string;
  channel: string;
  status: string;
  round?: string;
  country?: string;
}

const DetailsModal = ({ isOpen, onClose, content, onStream, onDownload }: DetailsModalProps) => {
  const [similarContent, setSimilarContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailedContent, setDetailedContent] = useState<TMDBMovie | TMDBTVShow | null>(null);
  const [trailerUrl, setTrailerUrl] = useState<string>('');
  const [streamingAvailable, setStreamingAvailable] = useState<boolean>(false);
  const [musicTracks, setMusicTracks] = useState<any[]>([]);
  const [musicLoading, setMusicLoading] = useState(false);

  useEffect(() => {
    if (isOpen && content) {
      fetchDetailedContent();
      fetchSimilarContent();
      fetchMusicTracks();
    }
  }, [isOpen, content]);

  useEffect(() => {
    if (detailedContent) {
      checkStreaming();
    }
  }, [detailedContent]);

  const checkStreaming = async () => {
    if (content && content.id && content.type === 'Movie') {
      try {
        // Wait for detailed content to be fetched first
        if (detailedContent && 'imdb_id' in detailedContent && detailedContent.imdb_id) {
          const available = await checkStreamingAvailability(detailedContent.imdb_id);
          setStreamingAvailable(available);
        } else {
          setStreamingAvailable(false);
        }
      } catch (error) {
        console.error('Error checking streaming availability:', error);
        setStreamingAvailable(false);
      }
    } else {
      setStreamingAvailable(false);
    }
  };

  const fetchDetailedContent = async () => {
    if (!content || !content.id) return;

    try {
      let details: TMDBMovie | TMDBTVShow | null = null;
      let videos: any[] = [];

      if (content.type === 'Movie') {
        details = await getMovieDetails(content.id);
        videos = await getMovieVideos(content.id);
      } else if (content.type === 'TV Series') {
        details = await getTVShowDetails(content.id);
        videos = await getTVShowVideos(content.id);
      }

      if (details) {
        setDetailedContent(details);
      }

      // Find the best trailer
      const trailer = videos.find(video => video.type === 'Trailer' && video.site === 'YouTube');
      if (trailer) {
        setTrailerUrl(`https://www.youtube.com/embed/${trailer.key}`);
      }
    } catch (error) {
      console.error('Error fetching detailed content:', error);
    }
  };

  const fetchSimilarContent = async () => {
    if (!content || !content.id) {
      setSimilarContent([]);
      return;
    }

    setLoading(true);
    try {
      let similar: TMDBMovie[] | TMDBTVShow[] = [];

      if (content.type === 'Movie') {
        similar = await getSimilarMovies(content.id);
      } else if (content.type === 'TV Series') {
        similar = await getSimilarTVShows(content.id);
      }

      // Transform TMDB data to our format
      const transformed = similar.map(item => ({
        title: 'title' in item ? item.title : item.name,
        type: content.type,
        genre: 'Unknown', // We could enhance this with genre mapping
        rating: item.vote_average.toFixed(1),
        year: 'release_date' in item ? new Date(item.release_date).getFullYear().toString() : new Date(item.first_air_date).getFullYear().toString(),
        duration: 'Unknown',
        image: getImageUrl(item.poster_path, 'w400'),
        id: item.id,
        description: item.overview
      }));

      setSimilarContent(transformed);
    } catch (error) {
      console.error('Error fetching similar content:', error);
      setSimilarContent([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMusicTracks = async () => {
    if (!content || !content.title || typeof content.title !== 'string') {
      setMusicTracks([]);
      return;
    }

    setMusicLoading(true);
    try {
      // Use a free music API like Deezer or Last.fm
      const searchQuery = encodeURIComponent(content.title);
      const response = await fetch(`https://api.deezer.com/search/track?q=${searchQuery}&limit=5`);
      const data = await response.json();

      if (data.data && data.data.length > 0) {
        const tracks = data.data.map((track: any) => ({
          id: track.id,
          title: track.title || 'Unknown Title',
          artist: track.artist?.name || 'Unknown Artist',
          album: track.album?.title || 'Unknown Album',
          duration: track.duration || 0,
          preview: track.preview || '',
          link: track.link || ''
        }));
        setMusicTracks(tracks);
      } else {
        setMusicTracks([]);
      }
    } catch (error) {
      console.error('Error fetching music tracks:', error);
      setMusicTracks([]);
    } finally {
      setMusicLoading(false);
    }
  };

  if (!isOpen || !content) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Use detailed content if available, otherwise fallback to original content
  const displayContent = detailedContent || content;
  const backdropImage = detailedContent?.backdrop_path
    ? getImageUrl(detailedContent.backdrop_path, 'w1280')
    : content.image;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-gray-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header with Backdrop */}
        <div className="relative">
          <img
            src={backdropImage}
            alt={displayContent.title || displayContent.name}
            className="w-full h-64 md:h-80 object-cover rounded-t-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent rounded-t-2xl"></div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors duration-200"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* Type Badge */}
          <div className="absolute top-4 left-4">
            <span className={`px-3 py-1 text-white text-sm font-semibold rounded-full ${
              isMatch(content) ? 'bg-blue-600' : content.type === 'Match' ? 'bg-green-600' : 'bg-red-600'
            }`}>
              {isMatch(content) ? 'Match' : content.type}
            </span>
          </div>

          {/* Title Overlay */}
          <div className="absolute bottom-4 left-4 right-4">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {content.type === 'Match'
                ? `${content.homeTeam} vs ${content.awayTeam}`
                : displayContent.title || displayContent.name}
            </h1>
            <div className="flex items-center space-x-4 text-sm text-gray-300">
              {content.type === 'Match' ? (
                <>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(content.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{content.time}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span>{displayContent.vote_average?.toFixed(1) || content.rating}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>
                      {displayContent.runtime
                        ? `${displayContent.runtime} min`
                        : displayContent.episode_run_time?.[0]
                        ? `${displayContent.episode_run_time[0]} min`
                        : content.duration}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {displayContent.release_date
                        ? new Date(displayContent.release_date).getFullYear()
                        : displayContent.first_air_date
                        ? new Date(displayContent.first_air_date).getFullYear()
                        : content.year}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Tagline */}
          {displayContent.tagline && (
            <div className="text-center">
              <p className="text-lg italic text-gray-300">"{displayContent.tagline}"</p>
            </div>
          )}

          {/* Trailer */}
          {trailerUrl && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">Trailer</h2>
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <iframe
                  src={`${trailerUrl}?modestbranding=1&rel=0`}
                  title="Trailer"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                ></iframe>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Description</h2>
            <p className="text-gray-300 leading-relaxed">
              {displayContent.overview || content.description}
            </p>
          </div>

          {/* Genres */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-3">Genres</h2>
            <div className="flex flex-wrap gap-2">
              {displayContent.genres?.map((genre: any) => (
                <span key={genre.id} className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm">
                  {genre.name}
                </span>
              )) || (
                <span className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm">
                  {content.genre}
                </span>
              )}
            </div>
          </div>

          {/* Additional Info for Movies */}
          {content.type === 'Movie' && detailedContent && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Movie Details</h2>
                <div className="space-y-2 text-gray-300">
                  <p><span className="font-medium">Release Date:</span> {new Date(displayContent.release_date).toLocaleDateString()}</p>
                  <p><span className="font-medium">Rating:</span> {displayContent.vote_average.toFixed(1)}/10 ({displayContent.vote_count} votes)</p>
                  <p><span className="font-medium">Runtime:</span> {displayContent.runtime} minutes</p>
                  {displayContent.budget && displayContent.budget > 0 && (
                    <p><span className="font-medium">Budget:</span> ${displayContent.budget.toLocaleString()}</p>
                  )}
                  {displayContent.revenue && displayContent.revenue > 0 && (
                    <p><span className="font-medium">Revenue:</span> ${displayContent.revenue.toLocaleString()}</p>
                  )}
                  <p><span className="font-medium">Status:</span> {displayContent.status}</p>
                  <p><span className="font-medium">Original Language:</span> {displayContent.original_language.toUpperCase()}</p>
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Production</h2>
                <div className="space-y-2 text-gray-300">
                  {displayContent.production_companies && displayContent.production_companies.length > 0 && (
                    <div>
                      <p className="font-medium mb-1">Production Companies:</p>
                      <div className="flex flex-wrap gap-1">
                        {displayContent.production_companies.slice(0, 3).map((company: any) => (
                          <span key={company.id} className="text-sm bg-gray-800 px-2 py-1 rounded">
                            {company.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-6 space-y-2">
                  <button
                    onClick={() => {
                      if (trailerUrl) {
                        // Open trailer in streaming modal
                        const trailerContent = {
                          ...content,
                          videoUrl: trailerUrl,
                          title: `${content.title} - Trailer`
                        };
                        window.dispatchEvent(new CustomEvent('streamContent', { detail: trailerContent }));
                      } else {
                        onStream(content);
                      }
                    }}
                    className={`w-full text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center ${
                      streamingAvailable ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    <Play className="w-5 h-5 mr-2" />
                    {trailerUrl ? 'Watch Trailer' : streamingAvailable ? 'Stream Movie' : 'Not Available'}
                  </button>
                  <button
                    onClick={() => onDownload(content)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Additional Info for TV Shows */}
          {content.type === 'TV Series' && detailedContent && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">TV Show Details</h2>
                <div className="space-y-2 text-gray-300">
                  <p><span className="font-medium">First Air Date:</span> {new Date(displayContent.first_air_date).toLocaleDateString()}</p>
                  <p><span className="font-medium">Rating:</span> {displayContent.vote_average.toFixed(1)}/10 ({displayContent.vote_count} votes)</p>
                  {displayContent.number_of_seasons && (
                    <p><span className="font-medium">Seasons:</span> {displayContent.number_of_seasons}</p>
                  )}
                  {displayContent.number_of_episodes && (
                    <p><span className="font-medium">Episodes:</span> {displayContent.number_of_episodes}</p>
                  )}
                  {displayContent.episode_run_time && displayContent.episode_run_time.length > 0 && (
                    <p><span className="font-medium">Episode Runtime:</span> {displayContent.episode_run_time[0]} minutes</p>
                  )}
                  <p><span className="font-medium">Status:</span> {displayContent.status}</p>
                  <p><span className="font-medium">Type:</span> {displayContent.type}</p>
                  <p><span className="font-medium">Original Language:</span> {displayContent.original_language.toUpperCase()}</p>
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Production</h2>
                <div className="space-y-2 text-gray-300">
                  {displayContent.production_companies && displayContent.production_companies.length > 0 && (
                    <div>
                      <p className="font-medium mb-1">Production Companies:</p>
                      <div className="flex flex-wrap gap-1">
                        {displayContent.production_companies.slice(0, 3).map((company: any) => (
                          <span key={company.id} className="text-sm bg-gray-800 px-2 py-1 rounded">
                            {company.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {displayContent.origin_country && displayContent.origin_country.length > 0 && (
                    <p><span className="font-medium">Origin Country:</span> {displayContent.origin_country.join(', ')}</p>
                  )}
                </div>
                <div className="mt-6 space-y-2">
                  <button
                    onClick={() => {
                      if (trailerUrl) {
                        // Open trailer in streaming modal
                        const trailerContent = {
                          ...content,
                          videoUrl: trailerUrl,
                          title: `${content.title} - Trailer`
                        };
                        window.dispatchEvent(new CustomEvent('streamContent', { detail: trailerContent }));
                      } else {
                        onStream(content);
                      }
                    }}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    {trailerUrl ? 'Watch Trailer' : 'Stream Series'}
                  </button>
                  <button
                    onClick={() => onDownload(content)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Match Details */}
          {isMatch(content) && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Match Details</h2>
                <div className="space-y-2 text-gray-300">
                  <p><span className="font-medium">League:</span> {content.league}</p>
                  <p><span className="font-medium">Date:</span> {new Date(content.date).toLocaleDateString()}</p>
                  <p><span className="font-medium">Time:</span> {content.time}</p>
                  <p><span className="font-medium">Stadium:</span> {content.stadium}</p>
                  <p><span className="font-medium">Channel:</span> {content.channel}</p>
                  <p><span className="font-medium">Status:</span> {content.status}</p>
                  {content.round && <p><span className="font-medium">Round:</span> {content.round}</p>}
                  {content.country && <p><span className="font-medium">Country:</span> {content.country}</p>}
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Watch Options</h2>
                <div className="space-y-2">
                  <button
                    onClick={() => onStream(content)}
                    className={`w-full text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center ${
                      content.status === 'LIVE' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    <Play className="w-5 h-5 mr-2" />
                    {content.status === 'LIVE' ? 'Watch Live' : 'View Details'}
                  </button>
                  <button
                    onClick={() => onDownload(content)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download Highlights
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Fallback for non-TMDB content */}
          {(!detailedContent || !content.id) && content.type !== 'Match' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Content Details</h2>
                <div className="space-y-2 text-gray-300">
                  <p><span className="font-medium">Release Year:</span> {content.year}</p>
                  <p><span className="font-medium">Rating:</span> {content.rating}/10</p>
                  <p><span className="font-medium">Duration:</span> {content.duration}</p>
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Watch Options</h2>
                <div className="space-y-2">
                  <button
                    onClick={() => onStream(content)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Stream Content
                  </button>
                  <button
                    onClick={() => onDownload(content)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Music Tracks Section */}
          {musicTracks.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Related Music Tracks</h2>
              {musicLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {musicTracks.map((track: any, index: number) => (
                    <div
                      key={track.id}
                      className="flex items-center space-x-4 bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex-shrink-0 w-12 h-12 bg-gray-600 rounded flex items-center justify-center">
                        <span className="text-white text-sm font-bold">{index + 1}</span>
                      </div>
                      <div className="flex-grow min-w-0">
                        <h3 className="text-white font-medium truncate">{track.title}</h3>
                        <p className="text-gray-400 text-sm truncate">{track.artist} • {track.album}</p>
                      </div>
                      <div className="flex-shrink-0 text-gray-400 text-sm">
                        {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                      </div>
                      <div className="flex-shrink-0">
                        <button
                          onClick={() => window.open(track.link, '_blank')}
                          className="w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-colors duration-200"
                        >
                          <span className="text-white text-sm">▶</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* More Like This Section */}
          {similarContent.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">More Like This</h2>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {similarContent.map((similar, index) => (
                    <div
                      key={index}
                      className="group cursor-pointer"
                      onClick={() => window.dispatchEvent(new CustomEvent('viewDetails', { detail: similar }))}
                    >
                      <div className="relative overflow-hidden rounded-lg bg-gray-800 aspect-video mb-2 group-hover:scale-105 transition-transform duration-300">
                        <img
                          src={similar.image}
                          alt={similar.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm">▶</span>
                          </div>
                        </div>
                      </div>
                      <h3 className="text-white font-medium text-sm truncate">{similar.title}</h3>
                      <p className="text-gray-400 text-xs">{similar.genre}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailsModal;
