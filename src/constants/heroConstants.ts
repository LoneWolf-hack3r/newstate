import { HeroSlideData } from '../components/HeroSlide';

export const HERO_SLIDE_COUNT = 5;
export const HERO_AUTO_PLAY_INTERVAL = 8000;

export const FALLBACK_HERO_SLIDES: HeroSlideData[] = [
  {
    id: 1,
    title: "Stranger Things",
    description: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.",
    image: "https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=1280&h=720&fit=crop&crop=center",
    videoUrl: undefined,
    useVideo: false,
    rating: "TV-14",
    year: "2016",
    genre: "Sci-Fi, Horror, Drama",
    duration: "4 Seasons",
    type: 'tv'
  },
  {
    id: 2,
    title: "The Crown",
    description: "Follows the political rivalries and romance of Queen Elizabeth II's reign and the events that shaped the second half of the twentieth century.",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=1280&h=720&fit=crop&crop=center",
    videoUrl: undefined,
    useVideo: false,
    rating: "TV-MA",
    year: "2016",
    genre: "Biography, Drama, History",
    duration: "6 Seasons",
    type: 'tv'
  },
  {
    id: 3,
    title: "Money Heist",
    description: "An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history - stealing 2.4 billion euros from the Royal Mint of Spain.",
    image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=1280&h=720&fit=crop&crop=center",
    videoUrl: undefined,
    useVideo: false,
    rating: "TV-MA",
    year: "2017",
    genre: "Action, Crime, Drama",
    duration: "5 Seasons",
    type: 'tv'
  }
];
