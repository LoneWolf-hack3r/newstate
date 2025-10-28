import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Filter, TrendingUp, Clock, Star } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string, filters?: any) => void;
  onClear: () => void;
  placeholder?: string;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onClear,
  placeholder = "Search movies, TV shows, sports...",
  className = ""
}) => {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    genre: '',
    year: '',
    rating: '',
    duration: ''
  });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([
    'Breaking Bad', 'The Witcher', 'Manchester City', 'Action Movies', 'Sci-Fi Series'
  ]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mock content data for suggestions
  const mockContent = [
    'Breaking Bad', 'The Witcher', 'Game of Thrones', 'Stranger Things',
    'Manchester City vs Liverpool', 'Premier League', 'Action Movies',
    'Sci-Fi Series', 'Comedy Shows', 'Drama Films', 'Horror Movies',
    'Documentary Series', 'Sports Highlights', 'Live Football'
  ];

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }

    // Handle clicks outside to close expanded search
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length > 0) {
      // Generate suggestions based on query
      const filtered = mockContent.filter(item =>
        item.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const handleSearch = (searchQuery: string = query) => {
    if (searchQuery.trim()) {
      // Add to recent searches
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));

      onSearch(searchQuery, filters);
      setIsExpanded(false);
      setShowFilters(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setIsExpanded(false);
      setShowFilters(false);
      inputRef.current?.blur();
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    onClear();
  };

  const applyFilters = () => {
    if (query.trim()) {
      handleSearch();
    }
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      genre: '',
      year: '',
      rating: '',
      duration: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(f => f !== '');

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <div className="flex items-center bg-gray-800/50 backdrop-blur-sm rounded-full border border-gray-600/50 focus-within:border-red-500 transition-colors duration-200">
          <Search className="w-5 h-5 text-gray-400 ml-4" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            onKeyDown={handleKeyPress}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-white placeholder-gray-400 px-4 py-3 outline-none rounded-full"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-full transition-colors ${
              hasActiveFilters ? 'text-red-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Search Dropdown */}
        {isExpanded && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-sm rounded-xl border border-gray-700 shadow-2xl z-50 max-h-96 overflow-hidden">
            {/* Filters Panel */}
            {showFilters && (
              <div className="p-4 border-b border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold">Filters</h3>
                  <button
                    onClick={resetFilters}
                    className="text-sm text-gray-400 hover:text-white"
                  >
                    Reset
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({...filters, type: e.target.value})}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="movie">Movies</option>
                    <option value="tv-show">TV Shows</option>
                    <option value="sports">Sports</option>
                    <option value="music">Music</option>
                  </select>
                  <select
                    value={filters.genre}
                    onChange={(e) => setFilters({...filters, genre: e.target.value})}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="">All Genres</option>
                    <option value="Action">Action</option>
                    <option value="Comedy">Comedy</option>
                    <option value="Drama">Drama</option>
                    <option value="Sci-Fi">Sci-Fi</option>
                    <option value="Horror">Horror</option>
                  </select>
                  <select
                    value={filters.year}
                    onChange={(e) => setFilters({...filters, year: e.target.value})}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="">All Years</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                    <option value="2021">2021</option>
                  </select>
                  <select
                    value={filters.rating}
                    onChange={(e) => setFilters({...filters, rating: e.target.value})}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="">All Ratings</option>
                    <option value="9+">9+ Stars</option>
                    <option value="8+">8+ Stars</option>
                    <option value="7+">7+ Stars</option>
                  </select>
                  <select
                    value={filters.duration}
                    onChange={(e) => setFilters({...filters, duration: e.target.value})}
                    className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="">Any Duration</option>
                    <option value="short">Under 30 min</option>
                    <option value="medium">30-90 min</option>
                    <option value="long">Over 90 min</option>
                  </select>
                </div>
                <div className="flex justify-end mt-3">
                  <button
                    onClick={applyFilters}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}

            {/* Search Suggestions */}
            <div className="max-h-80 overflow-y-auto">
              {query && suggestions.length > 0 && (
                <div className="p-2">
                  <div className="text-xs text-gray-400 uppercase tracking-wide px-3 py-2">Suggestions</div>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(suggestion);
                        handleSearch(suggestion);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-800 transition-colors flex items-center space-x-3"
                    >
                      <Search className="w-4 h-4 text-gray-400" />
                      <span className="text-white">{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Recent Searches */}
              {recentSearches.length > 0 && !query && (
                <div className="p-2">
                  <div className="text-xs text-gray-400 uppercase tracking-wide px-3 py-2 flex items-center">
                    <Clock className="w-3 h-3 mr-2" />
                    Recent Searches
                  </div>
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(search);
                        handleSearch(search);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-800 transition-colors flex items-center space-x-3"
                    >
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-white">{search}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Trending Searches */}
              {!query && (
                <div className="p-2">
                  <div className="text-xs text-gray-400 uppercase tracking-wide px-3 py-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-2" />
                    Trending Now
                  </div>
                  {trendingSearches.map((trending, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(trending);
                        handleSearch(trending);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-800 transition-colors flex items-center space-x-3"
                    >
                      <TrendingUp className="w-4 h-4 text-gray-400" />
                      <span className="text-white">{trending}</span>
                      <Star className="w-4 h-4 text-yellow-500 ml-auto" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
