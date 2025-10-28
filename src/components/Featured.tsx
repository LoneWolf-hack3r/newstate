import React, { useState, useEffect } from 'react';
import { Play, Star, Clock, Download, Plus, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTrendingMovies, getTrendingTVShows, getPopularMovies, getPopularTVShows, getImageUrl, TMDBMovie, TMDBTVShow } from '../services/tmdbApi';

interface FeaturedItem {
  id: number;
  title: string;
  type: string;
  rating: number;
  duration: string;
  year: string;
  genre: string;
  image: string;
  description: string;
  videoUrl?: string;
}

const Featured = () => {
  const [featuredContent, setFeaturedContent] = useState<FeaturedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedContent = async () => {
      try {
        setLoading(true);

        // Fetch trending and popular content from TMDB
        const [trendingMovies, trendingTVShows, popularMovies, popularTVShows] = await Promise.all([
          getTrendingMovies(),
          getTrendingTVShows(),
          getPopularMovies(),
          getPopularTVShows()
        ]);

        // Process movies
        const processMovies = (movies: TMDBMovie[], isTrending = false): FeaturedItem[] => {
          return movies.map((movie: TMDBMovie) => ({
            id: movie.id,
            title: movie.title,
            type: 'Movie',
            rating: movie.vote_average,
            duration: '2h 0m',
            year: new Date(movie.release_date).getFullYear().toString(),
            genre: 'Action, Drama', // Simplified - could map genre_ids
            image: movie.poster_path ? getImageUrl(movie.poster_path, 'w400') : 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=400&h=600&fit=crop&crop=center',
            description: movie.overview?.substring(0, 100) + '...' || 'A great movie to watch.',
            videoUrl: undefined // Will be fetched when needed
          }));
        };

        // Process TV shows
        const processTVShows = (shows: TMDBTVShow[], isTrending = false): FeaturedItem[] => {
          return shows.map((show: TMDBTVShow) => ({
            id: show.id,
            title: show.name,
            type: 'TV Show',
            rating: show.vote_average,
            duration: `${show.number_of_seasons || 'Multiple'} Seasons`,
            year: new Date(show.first_air_date).getFullYear().toString(),
            genre: 'Drama, Series', // Simplified
            image: show.poster_path ? getImageUrl(show.poster_path, 'w400') : 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=600&fit=crop&crop=center',
            description: show.overview?.substring(0, 100) + '...' || 'A great TV show to watch.',
            videoUrl: undefined
          }));
        };

        const movies = [...processMovies(trendingMovies, true), ...processMovies(popularMovies)];
        const tvShows = [...processTVShows(trendingTVShows, true), ...processTVShows(popularTVShows)];

        // Remove duplicates based on id
        const uniqueMovies = movies.filter((movie, index, self) =>
          index === self.findIndex(m => m.id === movie.id)
        );
        const uniqueTVShows = tvShows.filter((show, index, self) =>
          index === self.findIndex(s => s.id === show.id)
        );

        setFeaturedContent([...uniqueMovies, ...uniqueTVShows]);
        setError(null);
      } catch (err) {
        console.error('Error fetching featured content:', err);
        setError('Failed to load featured content. Using fallback data.');

        // Fallback data with Unsplash images
        const fallbackContent: FeaturedItem[] = [
          {
            id: 1,
            title: 'Stranger Things',
            type: 'TV Show',
            rating: 8.7,
            duration: '4 Seasons',
            year: '2016',
            genre: 'Sci-Fi, Horror, Drama',
            image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=600&fit=crop&crop=center',
            description: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments.',
            videoUrl: undefined
          },
          {
            id: 2,
            title: 'The Crown',
            type: 'TV Show',
            rating: 8.6,
            duration: '6 Seasons',
            year: '2016',
            genre: 'Biography, Drama, History',
            image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop&crop=center',
            description: 'Follows the political rivalries and romance of Queen Elizabeth II\'s reign.',
            videoUrl: undefined
          },
          {
            id: 3,
            title: 'Money Heist',
            type: 'TV Show',
            rating: 8.3,
            duration: '5 Seasons',
            year: '2017',
            genre: 'Action, Crime, Drama',
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop&crop=center',
            description: 'An unusual group of robbers attempt to carry out the most perfect robbery.',
            videoUrl: undefined
          }
        ];
        setFeaturedContent(fallbackContent);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedContent();
  }, []);

  const ContentRow = ({ title, items }: { title: string; items: any[] }) => {
    const [scrollPosition, setScrollPosition] = useState(0);
    const itemsPerView = 6;
    const itemWidth = 200; // Approximate width of each item
    const maxScroll = Math.max(0, items.length - itemsPerView) * itemWidth;

    const scrollLeft = () => {
      setScrollPosition(Math.max(0, scrollPosition - itemWidth * 3));
    };

    const scrollRight = () => {
      setScrollPosition(Math.min(maxScroll, scrollPosition + itemWidth * 3));
    };

    return (
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-4">{title}</h2>
        <div className="relative group">
          {/* Left Arrow */}
          {scrollPosition > 0 && (
            <button
              onClick={scrollLeft}
              className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-black/80 hover:bg-black rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
          )}

          {/* Content Container */}
          <div className="overflow-hidden">
            <div
              className="flex space-x-4 transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${scrollPosition}px)` }}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-48 cursor-pointer group/item"
                  onClick={() => window.dispatchEvent(new CustomEvent('viewDetails', { detail: item }))}
                >
                  <div className="relative overflow-hidden rounded-md bg-gray-800">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-72 object-cover group-hover/item:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover/item:bg-black/20 transition-colors duration-300"></div>

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity duration-300">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.dispatchEvent(new CustomEvent('streamContent', { detail: item }));
                        }}
                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-200"
                      >
                        <Play className="w-6 h-6 text-black fill-current ml-1" />
                      </button>
                    </div>

                    {/* Add to List Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Add to list functionality
                      }}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/60 hover:bg-black rounded-full flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"
                    >
                      <Plus className="w-4 h-4 text-white" />
                    </button>
                  </div>

                  <div className="mt-2">
                    <h3 className="text-white text-sm font-medium truncate">{item.title}</h3>
                    <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                      <span>{item.year}</span>
                      <span>•</span>
                      <span>{item.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Arrow */}
          {scrollPosition < maxScroll && (
            <button
              onClick={scrollRight}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-black/80 hover:bg-black rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="pt-8 pb-16 bg-black">
      <div className="container-custom">
        {loading && (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-red-500 mx-auto mb-4" />
            <p className="text-gray-400">Loading featured content...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-12">
            <ContentRow
              title="Trending Now"
              items={featuredContent.slice(0, 15)}
            />

            <ContentRow
              title="TV Shows"
              items={featuredContent.filter(item => item.type === 'TV Show')}
            />

            <ContentRow
              title="Movies"
              items={featuredContent.filter(item => item.type === 'Movie')}
            />

            <ContentRow
              title="New Releases"
              items={featuredContent.slice(5, 20)}
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default Featured;
