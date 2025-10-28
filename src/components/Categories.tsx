import React, { useState, useEffect } from 'react';
import { Film, Music, Zap, Play } from 'lucide-react';
import { getGenres, getMoviesByGenre, getImageUrl } from '../services/tmdbApi';

interface Category {
  id: string;
  title: string;
  image: string;
  description: string;
}

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const genreData = await getGenres();

        // Fetch real poster images from TMDB for each genre
        const mappedCategories: Category[] = await Promise.all(
          genreData.slice(0, 8).map(async (genre: { id: number; name: string }) => {
            try {
              // Get movies for this genre to use their poster images
              const movies = await getMoviesByGenre(genre.id);
              const posterPath = movies[0]?.poster_path;

              return {
                id: genre.id.toString(),
                title: genre.name,
                image: posterPath ? getImageUrl(posterPath, 'w400') : 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=400&h=400&fit=crop&crop=center',
                description: `Explore ${genre.name.toLowerCase()} movies and shows`
              };
            } catch (error) {
              console.warn(`Failed to fetch image for genre ${genre.name}:`, error);
              return {
                id: genre.id.toString(),
                title: genre.name,
                image: 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=400&h=400&fit=crop&crop=center',
                description: `Explore ${genre.name.toLowerCase()} movies and shows`
              };
            }
          })
        );

        setCategories(mappedCategories);
      } catch (error) {
        console.error('Error fetching genres:', error);
        // Fallback categories
        setCategories([
          {
            id: 'action',
            title: 'Action & Adventure',
            image: 'https://images.unsplash.com/photo-1509347528160-d04aa9f029dc?w=400&h=400&fit=crop&crop=center',
            description: 'High-octane thrills and epic adventures'
          },
          {
            id: 'comedy',
            title: 'Comedy',
            image: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=400&h=400&fit=crop&crop=center',
            description: 'Laugh-out-loud moments and feel-good stories'
          },
          {
            id: 'drama',
            title: 'Drama',
            image: 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=400&h=400&fit=crop&crop=center',
            description: 'Compelling stories and emotional journeys'
          },
          {
            id: 'horror',
            title: 'Horror',
            image: 'https://images.unsplash.com/photo-1509347528160-d04aa9f029dc?w=400&h=400&fit=crop&crop=center',
            description: 'Spine-chilling tales and supernatural scares'
          },
          {
            id: 'romance',
            title: 'Romance',
            image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=400&fit=crop&crop=center',
            description: 'Love stories that touch the heart'
          },
          {
            id: 'scifi',
            title: 'Sci-Fi & Fantasy',
            image: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=400&fit=crop&crop=center',
            description: 'Imaginative worlds and futuristic adventures'
          },
          {
            id: 'documentary',
            title: 'Documentary',
            image: 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=400&h=400&fit=crop&crop=center',
            description: 'Real stories from around the world'
          },
          {
            id: 'animation',
            title: 'Animation',
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center',
            description: 'Animated worlds for all ages'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="py-16 bg-black">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Browse by Category
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Explore our vast collection of movies and TV shows across different genres
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((category) => (
            <div
              key={category.id}
              className="relative group cursor-pointer overflow-hidden rounded-lg"
              onClick={() => window.dispatchEvent(new CustomEvent('browseCategory', { detail: category }))}
            >
              <div className="aspect-square relative">
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300"></div>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-200">
                    <Play className="w-6 h-6 text-black fill-current ml-1" />
                  </button>
                </div>

                {/* Title Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-semibold text-lg mb-1">{category.title}</h3>
                  <p className="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {category.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Categories */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-gray-900/50 rounded-lg hover:bg-gray-800/50 transition-colors duration-200 cursor-pointer">
            <Music className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Music</h3>
            <p className="text-gray-400 text-sm">Stream your favorite tracks</p>
          </div>

          <div className="text-center p-6 bg-gray-900/50 rounded-lg hover:bg-gray-800/50 transition-colors duration-200 cursor-pointer">
            <Zap className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Live Sports</h3>
            <p className="text-gray-400 text-sm">Watch games live</p>
          </div>

          <div className="text-center p-6 bg-gray-900/50 rounded-lg hover:bg-gray-800/50 transition-colors duration-200 cursor-pointer">
            <Film className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Kids</h3>
            <p className="text-gray-400 text-sm">Family-friendly content</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Categories;
