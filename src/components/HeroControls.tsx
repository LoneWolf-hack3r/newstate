import React from 'react';
import { Play, Info, Plus } from 'lucide-react';

export interface HeroSlideData {
  id: number;
  title: string;
  description: string;
  image: string;
  videoUrl?: string;
  useVideo: boolean;
  rating: string;
  year: string;
  genre: string;
  duration: string;
  type: 'movie' | 'tv';
}

interface HeroControlsProps {
  slides: HeroSlideData[];
  currentSlide: number;
  onSlideChange: (index: number) => void;
  currentHero: HeroSlideData;
}

const HeroControls: React.FC<HeroControlsProps> = ({
  slides,
  currentSlide,
  onSlideChange,
  currentHero,
}) => {
  return (
    <>
      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => onSlideChange(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? 'bg-red-500' : 'bg-white/50'
            }`}
          />
        ))}
      </div>

      <div className="container-custom relative z-10 h-screen flex items-center">
        <div className="max-w-2xl space-y-6">
          {/* Logo */}
          <div className="mb-8">
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tight">
              N
            </h1>
          </div>

          {/* Content Info */}
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              {currentHero.title}
            </h2>

            <div className="flex items-center space-x-4 text-sm text-white">
              <span className="px-2 py-1 bg-red-600 rounded text-xs font-semibold">
                {currentHero.rating}
              </span>
              <span>{currentHero.year}</span>
              <span>{currentHero.duration}</span>
            </div>

            <p className="text-lg text-gray-200 leading-relaxed max-w-xl">
              {currentHero.description}
            </p>

            <div className="text-sm text-gray-300">
              {currentHero.genre}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4 pt-4">
            <button className="bg-white text-black px-8 py-3 rounded font-semibold hover:bg-gray-200 transition-colors duration-200 flex items-center">
              <Play className="w-5 h-5 mr-2 fill-current" />
              Play
            </button>
            <button className="bg-gray-500/70 text-white px-8 py-3 rounded font-semibold hover:bg-gray-500/50 transition-colors duration-200 flex items-center">
              <Info className="w-5 h-5 mr-2" />
              More Info
            </button>
            <button className="w-10 h-10 bg-gray-500/70 text-white rounded-full flex items-center justify-center hover:bg-gray-500/50 transition-colors duration-200">
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {/* Age Rating */}
          <div className="pt-8">
            <div className="inline-flex items-center space-x-2 bg-black/30 backdrop-blur-sm px-4 py-2 rounded">
              <span className="text-sm text-gray-300">Rated:</span>
              <span className="text-white font-semibold">{currentHero.rating}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Fade Bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent"></div>
    </>
  );
};

export default HeroControls;
