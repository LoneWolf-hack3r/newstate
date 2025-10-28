import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (preferences: { favoriteGenres: string[] }) => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, onComplete }) => {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const genres = [
    'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime', 'Documentary',
    'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery', 'Romance',
    'Sci-Fi', 'Sport', 'Thriller', 'War', 'Western'
  ];

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const handleSubmit = () => {
    if (selectedGenres.length > 0) {
      onComplete({ favoriteGenres: selectedGenres });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-white">Welcome to N!</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold text-white mb-4">Choose your favorite genres</h3>
          <p className="text-gray-300 mb-6">
            Select the genres you're most interested in to personalize your experience and get better recommendations.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {genres.map(genre => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className={`p-3 rounded-lg border-2 transition-all duration-200 text-left ${
                  selectedGenres.includes(genre)
                    ? 'border-red-500 bg-red-500/20 text-white'
                    : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{genre}</span>
                  {selectedGenres.includes(genre) && (
                    <Check className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={handleSubmit}
            disabled={selectedGenres.length === 0}
            className={`px-6 py-3 rounded font-semibold transition-colors duration-200 ${
              selectedGenres.length > 0
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal;
