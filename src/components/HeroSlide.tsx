import React from 'react';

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

interface HeroSlideProps {
  slide: HeroSlideData;
  isActive: boolean;
}

const HeroSlide: React.FC<HeroSlideProps> = ({ slide, isActive }) => {
  return (
    <div
      className={`absolute inset-0 transition-opacity duration-1000 ${
        isActive ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {slide.useVideo && slide.videoUrl ? (
        <iframe
          src={slide.videoUrl}
          className="w-full h-full object-cover scale-105"
          frameBorder="0"
          allow="autoplay; encrypted-media"
          allowFullScreen
          title={`${slide.title} trailer`}
        />
      ) : (
        <img
          src={slide.image}
          alt={slide.title}
          className="w-full h-full object-cover scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
    </div>
  );
};

export default HeroSlide;
