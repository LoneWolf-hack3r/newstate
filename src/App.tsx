import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Categories from './components/Categories';
import Featured from './components/Featured';
import LiveSports from './components/LiveSports';
import Downloads from './components/Downloads';
import Contact from './components/Contact';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import ProfileModal from './components/ProfileModal';
import ReminderModal from './components/ReminderModal';
import StreamingModal from './components/StreamingModal';
import DownloadModal from './components/DownloadModal';
import DetailsModal from './components/DetailsModal';
import PageModal from './components/PageModal';
import OnboardingModal from './components/OnboardingModal';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState({
    name: '',
    email: '',
    joinDate: '',
    preferences: {
      favoriteGenres: [] as string[],
      watchHistory: [] as any[],
      downloads: [] as any[],
      reminders: [] as any[],
      continueWatching: [] as any[]
    },
    subscription: {
      plan: 'Free',
      expiresAt: null,
      features: ['Basic Streaming']
    }
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showStreamingModal, setShowStreamingModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPageModal, setShowPageModal] = useState(false);
  const [pageModalType, setPageModalType] = useState('');
  const [currentContent, setCurrentContent] = useState({
    title: '',
    type: '',
    size: '',
    videoUrl: '',
    isLive: false
  });
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const handleLogin = (email: string, password: string) => {
    // Load user data from localStorage if available
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
    }
    setIsLoggedIn(true);
    console.log('Logged in with:', email);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser({
      name: '',
      email: '',
      joinDate: '',
      preferences: {
        favoriteGenres: [],
        watchHistory: [],
        downloads: [],
        reminders: [],
        continueWatching: []
      },
      subscription: {
        plan: 'Free',
        expiresAt: null,
        features: ['Basic Streaming']
      }
    });
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    console.log('Logged out');
  };

  const handleUpdateProfile = (updates: Partial<typeof user>) => {
    setUser({ ...user, ...updates });
    console.log('Profile updated:', updates);
    // Track user behavior for recommendations
    if (updates.preferences) {
      console.log('User preferences updated:', updates.preferences);
      // Here you could send this data to a backend for personalized recommendations
    }
  };

  const handleOnboardingComplete = (preferences: { favoriteGenres: string[] }) => {
    setUser(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        favoriteGenres: preferences.favoriteGenres
      }
    }));
    localStorage.setItem('hasCompletedOnboarding', 'true');
    setShowOnboardingModal(false);
    // Generate initial recommendations based on preferences
    generateRecommendations(preferences.favoriteGenres);
  };

  const generateRecommendations = (favoriteGenres: string[]) => {
    // Mock recommendation algorithm based on viewing history and preferences
    const mockContent = [
      { title: 'Breaking Bad', type: 'tv-show', genre: 'Crime Drama', rating: '9.5', image: 'https://image.tmdb.org/t/p/w400/ggFHVNu6YYI5L9pCfOacjizRGt.jpg' },
      { title: 'The Witcher', type: 'tv-show', genre: 'Fantasy', rating: '8.2', image: 'https://image.tmdb.org/t/p/w400/7vjaCdMw15FEbXyLQTVa04URsPm.jpg' },
      { title: 'Inception', type: 'movie', genre: 'Sci-Fi Thriller', rating: '8.8', image: 'https://image.tmdb.org/t/p/w400/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg' },
      { title: 'Stranger Things', type: 'tv-show', genre: 'Sci-Fi Horror', rating: '8.7', image: 'https://image.tmdb.org/t/p/w400/56v2KjBlU4XaOv9rVYEQypROD7P.jpg' },
      { title: 'The Dark Knight', type: 'movie', genre: 'Action Crime', rating: '9.0', image: 'https://image.tmdb.org/t/p/w400/qJ2tW6WMUDux911r6m7haRef0WH.jpg' },
      { title: 'Game of Thrones', type: 'tv-show', genre: 'Fantasy', rating: '9.3', image: 'https://image.tmdb.org/t/p/w400/u3bZgnGQ9T01sWNhyveQz0FG1HN.jpg' },
      { title: 'Interstellar', type: 'movie', genre: 'Sci-Fi Drama', rating: '8.6', image: 'https://image.tmdb.org/t/p/w400/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
      { title: 'Pulp Fiction', type: 'movie', genre: 'Crime Drama', rating: '8.9', image: 'https://image.tmdb.org/t/p/w400/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg' }
    ];

    // Filter content based on favorite genres and viewing history
    const recommended = mockContent.filter(content => {
      const genreMatch = favoriteGenres.some(genre =>
        content.genre.toLowerCase().includes(genre.toLowerCase())
      );
      const historyMatch = user.preferences.watchHistory.some((watched: any) =>
        watched.title !== content.title // Avoid recommending already watched content
      );
      return genreMatch && !historyMatch;
    }).slice(0, 6);

    setRecommendations(recommended);
  };

  const handleSearch = async (query: string, filters?: any) => {
    console.log('Performing search:', query, 'with filters:', filters);

    try {
      // Import search functions dynamically to avoid circular dependencies
      const { searchMulti, searchMovies, searchTVShows } = await import('./services/tmdbApi');

      let results: any[] = [];

      // Determine search type based on filters or use multi-search
      if (filters?.type === 'movie') {
        const movies = await searchMovies(query);
        results = movies.map(movie => ({
          title: movie.title,
          type: 'movie',
          genre: movie.genres?.map(g => g.name).join(', ') || 'Unknown',
          rating: movie.vote_average.toFixed(1),
          year: movie.release_date.split('-')[0],
          image: movie.poster_path ? `https://image.tmdb.org/t/p/w400${movie.poster_path}` : 'https://via.placeholder.com/400x600?text=No+Image',
          id: movie.id,
          overview: movie.overview
        }));
      } else if (filters?.type === 'tv-show') {
        const tvShows = await searchTVShows(query);
        results = tvShows.map(show => ({
          title: show.name,
          type: 'tv-show',
          genre: show.genres?.map(g => g.name).join(', ') || 'Unknown',
          rating: show.vote_average.toFixed(1),
          year: show.first_air_date.split('-')[0],
          image: show.poster_path ? `https://image.tmdb.org/t/p/w400${show.poster_path}` : 'https://via.placeholder.com/400x600?text=No+Image',
          id: show.id,
          overview: show.overview
        }));
      } else {
        // Multi-search for all types
        const multiResults = await searchMulti(query);
        results = multiResults.map((item: any) => {
          const isMovie = 'title' in item;
          return {
            title: isMovie ? item.title : item.name,
            type: item.media_type === 'movie' ? 'movie' : item.media_type === 'tv' ? 'tv-show' : 'unknown',
            genre: item.genre_ids?.join(', ') || 'Unknown',
            rating: item.vote_average.toFixed(1),
            year: (isMovie ? item.release_date : item.first_air_date)?.split('-')[0] || 'Unknown',
            image: item.poster_path ? `https://image.tmdb.org/t/p/w400${item.poster_path}` : 'https://via.placeholder.com/400x600?text=No+Image',
            id: item.id,
            overview: item.overview
          };
        });
      }

      // Apply additional filters
      if (filters) {
        if (filters.genre && filters.genre !== '') {
          results = results.filter(item =>
            item.genre.toLowerCase().includes(filters.genre.toLowerCase())
          );
        }
        if (filters.year && filters.year !== '') {
          results = results.filter(item => item.year === filters.year);
        }
        if (filters.rating && filters.rating !== '') {
          const minRating = parseFloat(filters.rating.replace('+', ''));
          results = results.filter(item => {
            const rating = parseFloat(item.rating);
            return !isNaN(rating) && rating >= minRating;
          });
        }
      }

      setSearchResults(results);
      setShowPageModal(true);
      setPageModalType('search-results');
    } catch (error) {
      console.error('Search failed:', error);
      // Fallback to mock data if API fails
      const mockContent = [
        { title: 'Breaking Bad', type: 'tv-show', genre: 'Crime Drama', rating: '9.5', year: '2008', image: 'https://image.tmdb.org/t/p/w400/ggFHVNu6YYI5L9pCfOacjizRGt.jpg' },
        { title: 'The Witcher', type: 'tv-show', genre: 'Fantasy', rating: '8.2', year: '2019', image: 'https://image.tmdb.org/t/p/w400/7vjaCdMw15FEbXyLQTVa04URsPm.jpg' },
        { title: 'Inception', type: 'movie', genre: 'Sci-Fi Thriller', rating: '8.8', year: '2010', image: 'https://image.tmdb.org/t/p/w400/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg' },
        { title: 'Stranger Things', type: 'tv-show', genre: 'Sci-Fi Horror', rating: '8.7', year: '2016', image: 'https://image.tmdb.org/t/p/w400/56v2KjBlU4XaOv9rVYEQypROD7P.jpg' },
        { title: 'The Dark Knight', type: 'movie', genre: 'Action Crime', rating: '9.0', year: '2008', image: 'https://image.tmdb.org/t/p/w400/qJ2tW6WMUDux911r6m7haRef0WH.jpg' },
        { title: 'Game of Thrones', type: 'tv-show', genre: 'Fantasy', rating: '9.3', year: '2011', image: 'https://image.tmdb.org/t/p/w400/u3bZgnGQ9T01sWNhyveQz0FG1HN.jpg' }
      ];

      const results = mockContent.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.genre.toLowerCase().includes(query.toLowerCase())
      );

      setSearchResults(results);
      setShowPageModal(true);
      setPageModalType('search-results');
    }
  };

  const handleSetReminder = (reminder: any) => {
    console.log('Reminder set:', reminder);
    // Here you would typically save to local storage or send to backend
  };

  const handleStreamContent = (content: any) => {
    setCurrentContent({
      title: content.title,
      type: content.type,
      size: content.duration || '',
      videoUrl: content.videoUrl || '', // Add videoUrl if available
      isLive: content.isLive || false // Add isLive flag for live streams
    });
    setShowStreamingModal(true);
    // Track user behavior
    setUser(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        watchHistory: [...prev.preferences.watchHistory, {
          id: content.id,
          title: content.title,
          type: content.type,
          watchedAt: new Date().toISOString()
        }],
        continueWatching: [...prev.preferences.continueWatching, {
          id: content.id,
          title: content.title,
          type: content.type,
          progress: Math.floor(Math.random() * 90) + 10, // Mock progress 10-99%
          lastWatched: new Date().toISOString(),
          image: content.image,
          genre: content.genre
        }].slice(-10) // Keep only last 10 items
      }
    }));
  };

  const handleDownloadContent = (content: any) => {
    setCurrentContent({
      title: content.title,
      type: content.type,
      size: content.duration, // Using duration as size for demo
      videoUrl: '',
      isLive: false
    });
    setShowDownloadModal(true);
    // Track user behavior
    setUser(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        downloads: [...prev.preferences.downloads, {
          id: content.id,
          title: content.title,
          type: content.type,
          downloadedAt: new Date().toISOString()
        }]
      }
    }));
  };

  const handleViewDetails = (content: any) => {
    setSelectedContent(content);
    setShowDetailsModal(true);
  };

  useEffect(() => {
    // Check for existing authentication
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setIsLoggedIn(true);
    }

    // Check if user has completed onboarding
    const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
    if (!hasCompletedOnboarding && isLoggedIn) {
      setShowOnboardingModal(true);
    }

    // Add event listeners for custom events
    const handleStreamEvent = (event: any) => handleStreamContent(event.detail);
    const handleDownloadEvent = (event: any) => handleDownloadContent(event.detail);
    const handleReminderEvent = (event: any) => {
      const match = event.detail;
      const reminder = {
        title: `${match.homeTeam} vs ${match.awayTeam}`,
        date: match.date,
        time: 'Match Time',
        type: 'Football Match'
      };
      handleSetReminder(reminder);
      setShowReminderModal(true);
    };

    const handleDetailsEvent = (event: any) => handleViewDetails(event.detail);
    const handleLoginModalEvent = () => setShowLoginModal(true);
    const handleProfileModalEvent = () => setShowProfileModal(true);
    const handleSearchEvent = (event: any) => {
      console.log('Search query:', event.detail);
      // Here you could implement search functionality across all content
      // For now, just log the search term
    };

    const handlePageModalEvent = (event: any) => {
      setPageModalType(event.detail);
      setShowPageModal(true);
    };

    const handleBrowseCategoryEvent = async (event: any) => {
      const category = event.detail;
      console.log('Browsing category:', category);

      try {
        // Import search functions dynamically
        const { getMoviesByGenre, getTVShowsByGenre, getImageUrl } = await import('./services/tmdbApi');

        let results: any[] = [];

        // Fetch content based on category ID (genre ID)
        const genreId = parseInt(category.id);
        if (!isNaN(genreId)) {
          const [movies, tvShows] = await Promise.all([
            getMoviesByGenre(genreId),
            getTVShowsByGenre(genreId)
          ]);

          // Transform TMDB data to our format
          const transformedMovies = movies.map(movie => ({
            title: movie.title,
            type: 'movie',
            genre: movie.genres?.map(g => g.name).join(', ') || 'Unknown',
            rating: movie.vote_average.toFixed(1),
            year: movie.release_date.split('-')[0],
            image: movie.poster_path ? getImageUrl(movie.poster_path, 'w400') : 'https://via.placeholder.com/400x600?text=No+Image',
            id: movie.id,
            overview: movie.overview
          }));

          const transformedTVShows = tvShows.map(show => ({
            title: show.name,
            type: 'tv-show',
            genre: show.genres?.map(g => g.name).join(', ') || 'Unknown',
            rating: show.vote_average.toFixed(1),
            year: show.first_air_date.split('-')[0],
            image: show.poster_path ? getImageUrl(show.poster_path, 'w400') : 'https://via.placeholder.com/400x600?text=No+Image',
            id: show.id,
            overview: show.overview
          }));

          results = [...transformedMovies, ...transformedTVShows].slice(0, 20);
        }

        setSearchResults(results);
        setPageModalType('category-results');
        setShowPageModal(true);
      } catch (error) {
        console.error('Error fetching category content:', error);
        // Fallback to empty results
        setSearchResults([]);
        setPageModalType('category-results');
        setShowPageModal(true);
      }
    };

    window.addEventListener('streamContent', handleStreamEvent);
    window.addEventListener('downloadContent', handleDownloadEvent);
    window.addEventListener('setReminder', handleReminderEvent);
    window.addEventListener('viewDetails', handleDetailsEvent);
    window.addEventListener('openLoginModal', handleLoginModalEvent);
    window.addEventListener('openProfileModal', handleProfileModalEvent);
    window.addEventListener('searchContent', handleSearchEvent);
    window.addEventListener('openPageModal', handlePageModalEvent);
    window.addEventListener('browseCategory', handleBrowseCategoryEvent);

    return () => {
      window.removeEventListener('streamContent', handleStreamEvent);
      window.removeEventListener('downloadContent', handleDownloadEvent);
      window.removeEventListener('setReminder', handleReminderEvent);
      window.removeEventListener('viewDetails', handleDetailsEvent);
      window.removeEventListener('openLoginModal', handleLoginModalEvent);
      window.removeEventListener('openProfileModal', handleProfileModalEvent);
      window.removeEventListener('searchContent', handleSearchEvent);
      window.removeEventListener('openPageModal', handlePageModalEvent);
      window.removeEventListener('browseCategory', handleBrowseCategoryEvent);
    };
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setShowLoginModal(true)}
        onProfileClick={() => setShowProfileModal(true)}
        onLogout={handleLogout}
        onReminderClick={() => setShowReminderModal(true)}
        onSearch={handleSearch}
      />
      <main>
        <Hero />
        <Categories />
        <Featured />
        {/* Continue Watching Section */}
        {isLoggedIn && user.preferences.continueWatching.length > 0 && (
          <section className="py-16">
            <div className="container-custom">
              <h2 className="text-3xl font-bold text-white mb-8">Continue Watching</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {user.preferences.continueWatching.slice(0, 6).map((item: any, index: number) => (
                  <div
                    key={index}
                    className="group cursor-pointer"
                    onClick={() => handleViewDetails(item)}
                  >
                    <div className="relative overflow-hidden rounded-lg bg-gray-800 aspect-video mb-2 group-hover:scale-105 transition-transform duration-300">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
                      {/* Progress Bar */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
                        <div
                          className="h-full bg-red-600 transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                      </div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm">▶</span>
                        </div>
                      </div>
                    </div>
                    <h3 className="text-white font-medium text-sm truncate">{item.title}</h3>
                    <p className="text-gray-400 text-xs">{item.genre} • {item.progress}%</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        <LiveSports />
        {/* Recommended for You Section */}
        {isLoggedIn && recommendations.length > 0 && (
          <section className="py-16">
            <div className="container-custom">
              <h2 className="text-3xl font-bold text-white mb-8">Recommended for You</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {recommendations.slice(0, 6).map((item, index) => (
                  <div
                    key={index}
                    className="group cursor-pointer"
                    onClick={() => handleViewDetails(item)}
                  >
                    <div className="relative overflow-hidden rounded-lg bg-gray-800 aspect-video mb-2 group-hover:scale-105 transition-transform duration-300">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm">▶</span>
                        </div>
                      </div>
                    </div>
                    <h3 className="text-white font-medium text-sm truncate">{item.title}</h3>
                    <p className="text-gray-400 text-xs">{item.genre}</p>
                  </div>
                ))}
              </div>
              {recommendations.length > 6 && (
                <div className="text-center mt-8">
                  <button
                    onClick={() => {
                      setPageModalType('recommendations');
                      setShowPageModal(true);
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold transition-colors duration-200"
                  >
                    View All Recommendations
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
        <Downloads />
        <Contact />
      </main>
      <Footer />

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        onUpdateProfile={handleUpdateProfile}
      />

      <ReminderModal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        onSetReminder={handleSetReminder}
      />

      <StreamingModal
        isOpen={showStreamingModal}
        onClose={() => setShowStreamingModal(false)}
        content={currentContent}
      />

      <DownloadModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        content={currentContent}
      />

      <DetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        content={selectedContent}
        onStream={handleStreamContent}
        onDownload={handleDownloadContent}
      />

      <PageModal
        isOpen={showPageModal}
        onClose={() => setShowPageModal(false)}
        pageType={pageModalType}
        searchResults={searchResults}
        recommendations={recommendations}
      />

      <OnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onComplete={handleOnboardingComplete}
      />
    </div>
  );
}

export default App;
