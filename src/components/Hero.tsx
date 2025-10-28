import React, { useState, useEffect, useMemo } from 'react';
import { getTrendingMovies, getTrendingTVShows, getImageUrl, TMDBMovie, TMDBTVShow } from '../services/tmdbApi';
import { getVideoUrl } from '../utils/videoUtils';
import HeroSlide, { HeroSlideData } from './HeroSlide';
import HeroControls from './HeroControls';
import { HERO_SLIDE_COUNT, HERO_AUTO_PLAY_INTERVAL, FALLBACK_HERO_SLIDES } from '../constants/heroConstants';

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [heroSlides, setHeroSlides] = useState<HeroSlideData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const processedSlides = useMemo(() => {
    if (heroSlides.length === 0) return FALLBACK_HERO_SLIDES;
    return heroSlides;
  }, [heroSlides]);

  useEffect(() => {
    const fetchHeroContent = async () => {
      try {
        setLoading(true);
        const [movies, tvShows] = await Promise.all([
          getTrendingMovies(),
          getTrendingTVShows()
        ]);

        // Combine and shuffle movies and TV shows
        const combined = [...movies.map(movie => ({ ...movie, type: 'movie' as const })),
                          ...tvShows.map(show => ({ ...show, type: 'tv' as const }))];

        // Shuffle array
        const shuffled = combined.sort(() => 0.5 - Math.random());

        // Take first HERO_SLIDE_COUNT for hero slides and fetch videos
        const slides: HeroSlideData[] = await Promise.all(
          shuffled.slice(0, HERO_SLIDE_COUNT).map(async (item) => {
            const videoUrl = await getVideoUrl(item.id, item.type);
            const useVideo = !!videoUrl;

            return {
              id: item.id,
              title: item.type === 'movie' ? (item as TMDBMovie).title : (item as TMDBTVShow).name,
              description: item.overview || 'No description available.',
              image: item.backdrop_path ? getImageUrl(item.backdrop_path) : item.poster_path ? getImageUrl(item.poster_path) : 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=1280&h=720&fit=crop&crop=center',
              videoUrl,
              useVideo,
              rating: item.vote_average >= 8 ? 'TV-MA' : item.vote_average >= 7 ? 'TV-14' : 'TV-PG',
              year: item.type === 'movie'
                ? new Date((item as TMDBMovie).release_date).getFullYear().toString()
                : new Date((item as TMDBTVShow).first_air_date).getFullYear().toString(),
              genre: 'Action, Drama', // Simplified - could be enhanced with genre mapping
              duration: item.type === 'movie' ? '2h 15m' : 'Multiple Seasons', // Simplified
              type: item.type
            };
          })
        );

        setHeroSlides(slides);
        setError(null);
      } catch (err) {
        console.error('Error fetching hero content:', err);
        setError('Failed to load content. Using fallback data.');
        setHeroSlides(FALLBACK_HERO_SLIDES);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroContent();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % processedSlides.length);
    }, HERO_AUTO_PLAY_INTERVAL);
    return () => clearInterval(interval);
  }, [processedSlides.length]);

  const currentHero = processedSlides[currentSlide];

  if (loading) {
    return (
      <section id="hero" className="relative min-h-screen overflow-hidden bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </section>
    );
  }

  if (!currentHero) {
    return (
      <section id="hero" className="relative min-h-screen overflow-hidden bg-black flex items-center justify-center">
        <div className="text-white text-xl">No content available</div>
      </section>
    );
  }

  return (
    <section id="hero" className="relative min-h-screen overflow-hidden">
      {/* Background with Parallax */}
      <div className="absolute inset-0">
        <div className="relative w-full h-full">
          {processedSlides.map((slide, index) => (
            <HeroSlide
              key={slide.id}
              slide={slide}
              isActive={index === currentSlide}
            />
          ))}
        </div>

        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>
      </div>

      <HeroControls
        slides={processedSlides}
        currentSlide={currentSlide}
        onSlideChange={setCurrentSlide}
        currentHero={currentHero}
      />

      {/* Fade Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent"></div>
    </section>
  );
};

export default Hero;
