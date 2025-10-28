import React, { useState, useEffect } from 'react';
import { Menu, X, User, Bell, Gift, Bookmark } from 'lucide-react';
import SearchBar from './SearchBar';
import { getGenres } from '../services/tmdbApi';

interface HeaderProps {
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onProfileClick: () => void;
  onLogout: () => void;
  onReminderClick: () => void;
  onSearch?: (query: string, filters?: any) => void;
}

const Header: React.FC<HeaderProps> = ({
  isLoggedIn,
  onLoginClick,
  onProfileClick,
  onLogout,
  onReminderClick,
  onSearch
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [genres, setGenres] = useState<{ id: number; name: string }[]>([]);

  const handleSearch = (query: string, filters?: any) => {
    if (query.trim()) {
      if (onSearch) {
        onSearch(query, filters);
      } else {
        window.dispatchEvent(new CustomEvent('searchContent', { detail: query }));
      }
      console.log('Searching for:', query, 'with filters:', filters);
    }
  };

  const handleSearchClear = () => {
    // Handle search clear if needed
    console.log('Search cleared');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const genreData = await getGenres();
        // Get top 3 genres for navigation
        setGenres(genreData.slice(0, 3));
      } catch (error) {
        console.error('Error fetching genres:', error);
        // No fallback - let it remain empty if API fails
        setGenres([]);
      }
    };

    fetchGenres();
  }, []);

  const navItems = [
    { name: 'Movies', action: () => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'movies' })) },
    { name: 'Music', action: () => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'music' })) },
    { name: 'Matches', action: () => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'matches' })) },
    { name: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    { name: 'TV Shows', action: () => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'tv-shows' })) },
    { name: 'My List', action: () => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'my-list' })) },
    // Add dynamic genre items
    ...genres.map(genre => ({
      name: genre.name,
      action: () => window.dispatchEvent(new CustomEvent('browseCategory', { detail: { id: genre.id.toString(), title: genre.name } }))
    }))
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-black/95 backdrop-blur-sm' : 'bg-gradient-to-b from-black/80 to-transparent'
    }`}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <div className="flex-shrink-0">
              <h1 className="text-2xl md:text-3xl font-bold text-red-600">NEWSTATE</h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:block">
              <div className="flex items-center space-x-6">
                {navItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={item.action}
                    className="text-gray-300 hover:text-white text-sm font-medium transition-colors duration-200"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </nav>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="hidden md:block w-80">
              <SearchBar
                onSearch={handleSearch}
                onClear={handleSearchClear}
              />
            </div>

            {/* Notifications */}
            <button className="text-gray-300 hover:text-white transition-colors duration-200 hidden md:block">
              <Bell size={20} />
            </button>

            {/* Gift */}
            <button className="text-gray-300 hover:text-white transition-colors duration-200 hidden md:block">
              <Gift size={20} />
            </button>

            {/* Bookmark */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'bookmarks' }))}
              className="text-gray-300 hover:text-white transition-colors duration-200 hidden md:block"
            >
              <Bookmark size={20} />
            </button>

            {/* Profile/Login */}
            {isLoggedIn ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200">
                  <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center">
                    <User size={16} className="text-white" />
                  </div>
                  <span className="hidden md:block text-sm">Profile</span>
                </button>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-black/95 backdrop-blur-sm rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-700">
                  <div className="py-2">
                    <button
                      onClick={onProfileClick}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors duration-200"
                    >
                      Account
                    </button>
                    <button
                      onClick={onReminderClick}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors duration-200"
                    >
                      Notifications
                    </button>
                    <button
                      onClick={() => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'help' }))}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors duration-200"
                    >
                      Help Center
                    </button>
                    <div className="border-t border-gray-700 my-2"></div>
                    <button
                      onClick={onLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors duration-200"
                    >
                      Sign out of NEWSTATE
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors duration-200"
              >
                Sign In
              </button>
            )}

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-300 hover:text-white transition-colors duration-200"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-black/95 backdrop-blur-sm border-t border-gray-700">
            <div className="px-4 py-4 space-y-4">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    item.action();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white font-medium transition-colors duration-200 py-2"
                >
                  {item.name}
                </button>
              ))}
              <div className="border-t border-gray-700 pt-4">
                <button
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'bookmarks' }));
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white font-medium transition-colors duration-200 py-2"
                >
                  My Bookmarks
                </button>
                <button
                  onClick={() => {
                    onProfileClick();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white font-medium transition-colors duration-200 py-2"
                >
                  Account
                </button>
                <button
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'help' }));
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left text-gray-300 hover:text-white font-medium transition-colors duration-200 py-2"
                >
                  Help Center
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;