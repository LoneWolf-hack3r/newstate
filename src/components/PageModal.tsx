import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { getPopularMovies, getPopularTVShows, getMoviesByGenre, getImageUrl, TMDBMovie, TMDBTVShow } from '../services/tmdbApi';
import { getPopularMusicTracks, MusicTrack } from '../services/musicApi';
import { getLiveMatches, transformMatchToContentItem, SportsMatch } from '../services/sportsApi';

// Define more specific types for search results and recommendations
interface ContentItem {
  title: string;
  genre?: string;
  year?: number;
  rating: string;
  duration?: string;
  seasons?: number;
  type?: string;
  image: string;
  id?: number;
}

interface PageModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageType: string;
  searchResults?: ContentItem[]; // Using the more specific type
  recommendations?: ContentItem[]; // Using the more specific type
  onPlay?: (item: ContentItem) => void;
}

interface PageContent {
  title: string;
  content: React.ReactElement;
}

// Helper function to render a content card for movies/shows
const ContentCard = ({ item, onPlay }: { item: ContentItem; onPlay?: (item: ContentItem) => void }) => (
  <div key={item.title} className="glass-effect rounded-xl overflow-hidden card-hover group">
    <div className="relative">
      <img src={item.image} alt={item.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
      <div className="absolute bottom-4 left-4 right-4">
        <h3 className="text-white font-bold text-lg mb-1">{item.title}</h3>
        <div className="flex items-center justify-between text-sm text-gray-300">
          <span>{item.genre}</span>
          <span>⭐ {item.rating}</span>
        </div>
        {item.seasons ? (
          <div className="text-xs text-gray-400 mt-1">{item.seasons} Seasons</div>
        ) : item.year && item.duration ? (
          <div className="text-xs text-gray-400 mt-1">{item.year} • {item.duration}</div>
        ) : item.type ? (
          <div className="text-xs text-gray-400 mt-1">{item.type}</div>
        ) : null}
      </div>
      {onPlay && (
        <button
          onClick={() => onPlay(item)}
          className="absolute top-4 right-4 w-10 h-10 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <span className="text-white text-lg">▶</span>
        </button>
      )}
    </div>
  </div>
);

const PageModal: React.FC<PageModalProps> = ({ isOpen, onClose, pageType, searchResults, recommendations, onPlay }) => {
  if (!isOpen) return null;

  const [contentData, setContentData] = useState<ContentItem[]>([]);
  const [sportsData, setSportsData] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper function to transform TMDB movie data to ContentItem
  const transformMovieToContentItem = (movie: TMDBMovie): ContentItem => ({
    title: movie.title,
    genre: movie.genres?.map(g => g.name).join(', ') || 'Unknown',
    year: new Date(movie.release_date).getFullYear(),
    rating: movie.vote_average.toFixed(1),
    duration: movie.runtime ? `${movie.runtime} min` : undefined,
    type: 'Movie',
    image: getImageUrl(movie.poster_path || '', 'w400'),
    id: movie.id
  });

  // Helper function to transform TMDB TV show data to ContentItem
  const transformTVShowToContentItem = (show: TMDBTVShow): ContentItem => ({
    title: show.name,
    genre: show.genres?.map(g => g.name).join(', ') || 'Unknown',
    year: new Date(show.first_air_date).getFullYear(),
    rating: show.vote_average.toFixed(1),
    seasons: show.number_of_seasons,
    type: 'TV Series',
    image: getImageUrl(show.poster_path || '', 'w400'),
  id: show.id
});

// Helper function to transform MusicTrack data to ContentItem
const transformMusicTrackToContentItem = (track: MusicTrack): ContentItem => ({
  title: track.name,
  genre: track.artist,
  rating: '8.0',
  duration: track.duration,
  type: 'Music',
  image: track.image
});

  // Genre ID mapping
  const genreMap: { [key: string]: number } = {
    'action': 28,
    'comedy': 35,
    'drama': 18,
    'horror': 27,
    'romance': 10749,
    'scifi': 878,
    'documentary': 99,
    'animation': 16
  };

  // Fetch data based on pageType
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        let data: ContentItem[] = [];

        switch (pageType) {
          case 'tv-shows':
            const tvShows = await getPopularTVShows();
            data = tvShows.map(transformTVShowToContentItem);
            break;
          case 'movies':
            const movies = await getPopularMovies();
            data = movies.map(transformMovieToContentItem);
            break;
          case 'my-list':
            // For my-list, we'll use popular movies as placeholder
            const myListMovies = await getPopularMovies();
            data = myListMovies.slice(0, 6).map(transformMovieToContentItem);
            break;
          case 'category-action':
            const actionMovies = await getMoviesByGenre(genreMap.action);
            data = actionMovies.map(transformMovieToContentItem);
            break;
          case 'category-comedy':
            const comedyMovies = await getMoviesByGenre(genreMap.comedy);
            data = comedyMovies.map(transformMovieToContentItem);
            break;
          case 'category-drama':
            const dramaMovies = await getMoviesByGenre(genreMap.drama);
            data = dramaMovies.map(transformMovieToContentItem);
            break;
          case 'category-horror':
            const horrorMovies = await getMoviesByGenre(genreMap.horror);
            data = horrorMovies.map(transformMovieToContentItem);
            break;
          case 'category-romance':
            const romanceMovies = await getMoviesByGenre(genreMap.romance);
            data = romanceMovies.map(transformMovieToContentItem);
            break;
          case 'category-scifi':
            const scifiMovies = await getMoviesByGenre(genreMap.scifi);
            data = scifiMovies.map(transformMovieToContentItem);
            break;
          case 'category-documentary':
            const documentaryMovies = await getMoviesByGenre(genreMap.documentary);
            data = documentaryMovies.map(transformMovieToContentItem);
            break;
          case 'category-animation':
            const animationMovies = await getMoviesByGenre(genreMap.animation);
            data = animationMovies.map(transformMovieToContentItem);
            break;
          case 'music':
            const musicTracks = await getPopularMusicTracks();
            data = musicTracks.map(transformMusicTrackToContentItem);
            break;
          case 'matches':
            const matches = await getLiveMatches();
            data = matches.map(transformMatchToContentItem);
            break;
          default:
            data = [];
        }

        setContentData(data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load content. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && !['plans', 'giftcards', 'redeem', 'help', 'contact', 'privacy', 'terms', 'cookies', 'search-results', 'category-results', 'recommendations', 'bookmarks', 'new-popular'].includes(pageType)) {
      fetchData();
    }
  }, [pageType, isOpen]);

  const getPageContent = (type: string): PageContent => {

    switch (type) {
      case 'plans':
        return {
          title: 'Subscription Plans',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Choose Your Plan</h2>
                <p className="text-gray-400">Select the perfect plan for your entertainment needs</p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="glass-effect rounded-2xl p-6 text-center">
                  <h3 className="text-xl font-bold text-white mb-2">Basic</h3>
                  <div className="text-3xl font-bold gradient-text mb-4">$9.99<span className="text-sm text-gray-400">/month</span></div>
                  <ul className="text-left space-y-2 text-gray-300 mb-6">
                    <li>• HD Streaming</li>
                    <li>• 1 Device</li>
                    <li>• Movies & TV Shows</li>
                    <li>• Email Support</li>
                  </ul>
                  <button className="btn-primary w-full">Choose Basic</button>
                </div>

                <div className="glass-effect rounded-2xl p-6 text-center border-2 border-red-500">
                  <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold mb-2 inline-block">POPULAR</div>
                  <h3 className="text-xl font-bold text-white mb-2">Premium</h3>
                  <div className="text-3xl font-bold gradient-text mb-4">$19.99<span className="text-sm text-gray-400">/month</span></div>
                  <ul className="text-left space-y-2 text-gray-300 mb-6">
                    <li>• 4K Streaming</li>
                    <li>• 4 Devices</li>
                    <li>• Movies, TV, Music & Books</li>
                    <li>• Live Sports</li>
                    <li>• Priority Support</li>
                    <li>• Offline Downloads</li>
                  </ul>
                  <button className="btn-primary w-full">Choose Premium</button>
                </div>

                <div className="glass-effect rounded-2xl p-6 text-center">
                  <h3 className="text-xl font-bold text-white mb-2">Family</h3>
                  <div className="text-3xl font-bold gradient-text mb-4">$29.99<span className="text-sm text-gray-400">/month</span></div>
                  <ul className="text-left space-y-2 text-gray-300 mb-6">
                    <li>• Everything in Premium</li>
                    <li>• 6 Devices</li>
                    <li>• Family Profiles</li>
                    <li>• Parental Controls</li>
                    <li>• 24/7 Support</li>
                  </ul>
                  <button className="btn-primary w-full">Choose Family</button>
                </div>
              </div>
            </div>
          )
        };

      case 'giftcards':
        return {
          title: 'Gift Cards',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Give the Gift of Entertainment</h2>
                <p className="text-gray-400">Perfect for any occasion - movies, music, books, and live sports</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {['$25', '$50', '$100', '$200'].map((amount) => (
                  <div key={amount} className="glass-effect rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold gradient-text mb-2">{amount}</div>
                    <button className="btn-secondary w-full text-sm">Purchase</button>
                  </div>
                ))}
              </div>

              <div className="glass-effect rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">How Gift Cards Work</h3>
                <div className="space-y-3 text-gray-300">
                  <p>• Purchase a gift card with any amount</p>
                  <p>• Recipient receives a unique code via email</p>
                  <p>• Code can be redeemed for any NEWSTATE subscription</p>
                  <p>• No expiration date on gift cards</p>
                  <p>• Available for digital delivery or physical cards</p>
                </div>
              </div>
            </div>
          )
        };

      case 'redeem':
        return {
          title: 'Redeem Code',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Redeem Your Code</h2>
                <p className="text-gray-400">Enter your gift card or promo code to get started</p>
              </div>

              <div className="glass-effect rounded-xl p-6 max-w-md mx-auto">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Enter Code</label>
                    <input
                      type="text"
                      placeholder="XXXX-XXXX-XXXX-XXXX"
                      className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>
                  <button className="btn-primary w-full">Redeem Code</button>
                </div>
              </div>

              <div className="text-center text-gray-400 text-sm">
                <p>Need help? Contact our support team</p>
              </div>
            </div>
          )
        };

      case 'help':
        return {
          title: 'Help Center',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">How Can We Help?</h2>
                <p className="text-gray-400">Find answers to common questions and get support</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-effect rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Getting Started</h3>
                  <div className="space-y-3">
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">How do I create an account?</h4>
                      <p className="text-gray-400 text-sm">Click "Sign In" and select "Create Account" to get started.</p>
                    </div>
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">What devices are supported?</h4>
                      <p className="text-gray-400 text-sm">Web, iOS, Android, Smart TV, and more.</p>
                    </div>
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">How do I download content?</h4>
                      <p className="text-gray-400 text-sm">Premium subscribers can download for offline viewing.</p>
                    </div>
                  </div>
                </div>

                <div className="glass-effect rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Account & Billing</h3>
                  <div className="space-y-3">
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">How do I change my plan?</h4>
                      <p className="text-gray-400 text-sm">Go to Account Settings and select Subscription.</p>
                    </div>
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">Can I cancel anytime?</h4>
                      <p className="text-gray-400 text-sm">Yes, cancel anytime with no penalties.</p>
                    </div>
                    <div className="border-b border-gray-700 pb-2">
                      <h4 className="text-white font-semibold">How do refunds work?</h4>
                      <p className="text-gray-400 text-sm">Contact support within 7 days for refunds.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-effect rounded-xl p-6 text-center">
                <h3 className="text-xl font-bold text-white mb-4">Still Need Help?</h3>
                <p className="text-gray-400 mb-4">Our support team is here to help 24/7</p>
                <button className="btn-primary">Contact Support</button>
              </div>
            </div>
          )
        };

      case 'contact':
        return {
          title: 'Contact Us',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Get In Touch</h2>
                <p className="text-gray-400">We'd love to hear from you</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-effect rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Contact Information</h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">📧</span>
                      </div>
                      <div>
                        <div className="text-white font-semibold">Email</div>
                        <div className="text-gray-400">support@newstate.com</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">📞</span>
                      </div>
                      <div>
                        <div className="text-white font-semibold">Phone</div>
                        <div className="text-gray-400">0740549734</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">📍</span>
                      </div>
                      <div>
                        <div className="text-white font-semibold">HQ Address</div>
                        <div className="text-gray-400">Dar Es Salaam, Tanzania</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">🏢</span>
                      </div>
                      <div>
                        <div className="text-white font-semibold">Developed by</div>
                        <div className="text-gray-400">Devora Company Limited</div>
                        <a href="https://devora.co.tz" className="text-red-400 hover:text-red-300 text-sm">devora.co.tz</a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-effect rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Send us a Message</h3>
                  <form className="space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder="Your Name"
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        placeholder="Your Email"
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <select className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent">
                        <option>General Inquiry</option>
                        <option>Technical Support</option>
                        <option>Billing Question</option>
                        <option>Partnership</option>
                      </select>
                    </div>
                    <div>
                      <textarea
                        rows={4}
                        placeholder="Your Message"
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      ></textarea>
                    </div>
                    <button type="submit" className="btn-primary w-full">Send Message</button>
                  </form>
                </div>
              </div>
            </div>
          )
        };

      case 'privacy':
        return {
          title: 'Privacy Policy',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Privacy Policy</h2>
                <p className="text-gray-400">Last updated: January 2025</p>
              </div>

              <div className="glass-effect rounded-xl p-6 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Information We Collect</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We collect information you provide directly to us, such as when you create an account,
                    make a purchase, or contact us for support. This includes your name, email address,
                    payment information, and content preferences.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">How We Use Your Information</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We use the information we collect to provide, maintain, and improve our services,
                    process transactions, send you technical notices and support messages, and communicate
                    with you about products, services, and promotional offers.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Information Sharing</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We do not sell, trade, or otherwise transfer your personal information to third parties
                    without your consent, except as described in this policy. We may share your information
                    with trusted service providers who assist us in operating our website and conducting our business.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Data Security</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We implement appropriate security measures to protect your personal information against
                    unauthorized access, alteration, disclosure, or destruction. However, no method of
                    transmission over the internet is 100% secure.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Your Rights</h3>
                  <p className="text-gray-300 leading-relaxed">
                    You have the right to access, update, or delete your personal information. You can
                    manage your account settings or contact us to exercise these rights.
                  </p>
                </div>
              </div>
            </div>
          )
        };

      case 'terms':
        return {
          title: 'Terms of Service',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Terms of Service</h2>
                <p className="text-gray-400">Last updated: January 2025</p>
              </div>

              <div className="glass-effect rounded-xl p-6 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Acceptance of Terms</h3>
                  <p className="text-gray-300 leading-relaxed">
                    By accessing and using NEWSTATE, you accept and agree to be bound by the terms
                    and provision of this agreement. If you do not agree to abide by the above
                    aforementioned, please do not use this service.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Use License</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Permission is granted to temporarily access the materials on NEWSTATE's website
                    for personal, non-commercial transitory viewing only. This is the grant of a
                    license, not a transfer of title, and under this license you may not:
                  </p>
                  <ul className="text-gray-300 ml-6 mt-2 space-y-1">
                    <li>• Modify or copy the materials</li>
                    <li>• Use the materials for any commercial purpose</li>
                    <li>• Attempt to decompile or reverse engineer any software</li>
                    <li>• Remove any copyright or other proprietary notations</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Subscription Services</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Our subscription services are billed in advance on a recurring basis. You agree
                    to pay all charges associated with your account. Subscription fees are non-refundable
                    except as required by law or as expressly stated in our refund policy.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Content Usage</h3>
                  <p className="text-gray-300 leading-relaxed">
                    All content available through NEWSTATE is for personal, non-commercial use only.
                    You may not reproduce, distribute, display, or create derivative works of our content
                    without explicit permission.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Account Termination</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We reserve the right to terminate or suspend your account and access to our services
                    immediately, without prior notice, for any reason, including breach of these terms.
                  </p>
                </div>
              </div>
            </div>
          )
        };

      case 'cookies':
        return {
          title: 'Cookie Policy',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Cookie Policy</h2>
                <p className="text-gray-400">Last updated: January 2025</p>
              </div>

              <div className="glass-effect rounded-xl p-6 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">What Are Cookies</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Cookies are small text files that are placed on your computer or mobile device when
                    you visit our website. They allow us to remember your preferences and improve your
                    browsing experience.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">How We Use Cookies</h3>
                  <p className="text-gray-300 leading-relaxed">
                    We use cookies to:
                  </p>
                  <ul className="text-gray-300 ml-6 mt-2 space-y-1">
                    <li>• Remember your login status</li>
                    <li>• Analyze site traffic and usage</li>
                    <li>• Personalize content and recommendations</li>
                    <li>• Remember your preferences</li>
                    <li>• Provide social media features</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Types of Cookies We Use</h3>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-white font-semibold">Essential Cookies</h4>
                      <p className="text-gray-300 text-sm">Required for the website to function properly.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-semibold">Analytics Cookies</h4>
                      <p className="text-gray-300 text-sm">Help us understand how visitors use our website.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-semibold">Functional Cookies</h4>
                      <p className="text-gray-300 text-sm">Remember your preferences and settings.</p>
                    </div>
                    <div>
                      <h4 className="text-white font-semibold">Marketing Cookies</h4>
                      <p className="text-gray-300 text-sm">Used to deliver relevant advertisements.</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Managing Cookies</h3>
                  <p className="text-gray-300 leading-relaxed">
                    You can control and manage cookies in various ways. Most web browsers allow you to
                    control cookies through their settings. You can usually find these settings in the
                    'Options' or 'Preferences' menu of your browser.
                  </p>
                </div>
              </div>
            </div>
          )
        };

      case 'tv-shows':
        return {
          title: 'TV Shows',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">TV Shows</h2>
                <p className="text-gray-400">Discover the latest and greatest TV series</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: 'Breaking Bad', genre: 'Crime Drama', seasons: 5, rating: '9.5', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Game of Thrones', genre: 'Fantasy', seasons: 8, rating: '9.3', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Stranger Things', genre: 'Sci-Fi Horror', seasons: 4, rating: '8.7', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'The Crown', genre: 'Historical Drama', seasons: 5, rating: '8.6', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'The Mandalorian', genre: 'Sci-Fi Action', seasons: 2, rating: '8.8', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'The Witcher', genre: 'Fantasy Action', seasons: 2, rating: '8.2', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' }
                ].map((show) => (
                  <ContentCard key={show.title} item={show} />
                ))}
              </div>
            </div>
          )
        };

      case 'movies':
        return {
          title: 'Movies',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Movies</h2>
                <p className="text-gray-400">Explore our vast collection of blockbuster films</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: 'Inception', genre: 'Sci-Fi Thriller', year: 2010, rating: '8.8', duration: '148 min', type: 'Movie', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'The Dark Knight', genre: 'Action Crime', year: 2008, rating: '9.0', duration: '152 min', type: 'Movie', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Interstellar', genre: 'Sci-Fi Drama', year: 2014, rating: '8.6', duration: '169 min', type: 'Movie', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Parasite', genre: 'Thriller Drama', year: 2019, rating: '8.5', duration: '132 min', type: 'Movie', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Avengers: Endgame', genre: 'Action Sci-Fi', year: 2019, rating: '8.4', duration: '181 min', type: 'Movie', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Pulp Fiction', genre: 'Crime Drama', year: 1994, rating: '8.9', duration: '154 min', type: 'Movie', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' }
                ].map((movie) => (
                  <ContentCard key={movie.title} item={movie} />
                ))}
              </div>
            </div>
          )
        };

      case 'music':
        return {
          title: 'Music',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Music</h2>
                <p className="text-gray-400">Discover amazing tracks and artists from around the world</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contentData.map((track) => (
                  <ContentCard key={track.title} item={track} />
                ))}
              </div>
            </div>
          )
        };

      case 'matches':
        return {
          title: 'Live Matches',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Live Matches</h2>
                <p className="text-gray-400">Watch exciting sports matches from around the world</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: 'Manchester United vs Liverpool', genre: 'Premier League', rating: '9.2', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Barcelona vs Real Madrid', genre: 'La Liga', rating: '9.5', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Chelsea vs Arsenal', genre: 'Premier League', rating: '8.8', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Bayern Munich vs Borussia Dortmund', genre: 'Bundesliga', rating: '9.0', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'Juventus vs AC Milan', genre: 'Serie A', rating: '8.9', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
                  { title: 'PSG vs Marseille', genre: 'Ligue 1', rating: '8.6', duration: '90 min', type: 'Match', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
                ].map((match) => (
                  <ContentCard key={match.title} item={match} />
                ))}
              </div>
            </div>
          )
        };

      case 'new-popular':
        const newPopularItems: ContentItem[] = [
          { title: 'The Last of Us', type: 'TV Series', genre: 'Post-Apocalyptic Drama', rating: '9.2', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Oppenheimer', type: 'Movie', genre: 'Historical Drama', rating: '8.3', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Succession', type: 'TV Series', genre: 'Drama', rating: '8.9', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Barbie', type: 'Movie', genre: 'Comedy Fantasy', rating: '6.9', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Bear', type: 'TV Series', genre: 'Comedy Drama', rating: '8.6', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' }, // Assuming this was the last item
        ];

        return {
          title: 'New & Popular',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">New & Popular</h2>
                <p className="text-gray-400">The hottest content everyone's talking about</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {newPopularItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'search-results':
        // Search results page using the searchResults prop
        const results = searchResults && searchResults.length > 0 ? searchResults : [];
        return {
          title: 'Search Results',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Search Results</h2>
                <p className="text-gray-400">
                  {results.length > 0 ? `Found ${results.length} item(s) matching your search.` : 'No results found. Try a different search.'}
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-results':
        // Category results page using the searchResults prop
        const categoryResults = searchResults && searchResults.length > 0 ? searchResults : [];
        return {
          title: 'Category Results',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Category Results</h2>
                <p className="text-gray-400">
                  {categoryResults.length > 0 ? `Found ${categoryResults.length} item(s) in this category.` : 'No results found for this category.'}
                </p>
              </div>
              {categoryResults.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryResults.map((item) => (
                    <ContentCard key={item.title} item={item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🎬</div>
                  <h3 className="text-xl font-bold text-white mb-2">No content found</h3>
                  <p className="text-gray-400 mb-6">Try browsing other categories or search for specific content</p>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'movies' }))}
                    className="btn-primary"
                  >
                    Browse Movies
                  </button>
                </div>
              )}
            </div>
          )
        };

      case 'recommendations':
        // Recommendations page using the recommendations prop
        const recs = recommendations && recommendations.length > 0 ? recommendations : [];
        return {
          title: 'Recommended for You',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Recommended for You</h2>
                <p className="text-gray-400">Personalized recommendations based on your viewing history</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recs.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'my-list':
        // My List page - user's saved/bookmarked content
        const myListItems: ContentItem[] = [
          { title: 'Breaking Bad', type: 'TV Series', genre: 'Crime Drama', rating: '9.5', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Witcher', type: 'TV Series', genre: 'Fantasy', rating: '8.2', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Inception', type: 'Movie', genre: 'Sci-Fi Thriller', rating: '8.8', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Stranger Things', type: 'TV Series', genre: 'Sci-Fi Horror', rating: '8.7', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Dark Knight', type: 'Movie', genre: 'Action Crime', rating: '9.0', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Game of Thrones', type: 'TV Series', genre: 'Fantasy', rating: '9.3', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'My List',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">My List</h2>
                <p className="text-gray-400">Your saved content for later viewing</p>
              </div>
              {myListItems.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myListItems.map((item) => (
                    <ContentCard key={item.title} item={item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-xl font-bold text-white mb-2">Your list is empty</h3>
                  <p className="text-gray-400 mb-6">Add movies and TV shows to your list to watch them later</p>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'movies' }))}
                    className="btn-primary"
                  >
                    Browse Movies
                  </button>
                </div>
              )}
            </div>
          )
        };

      case 'bookmarks':
        // Bookmarks page - user's bookmarked content
        const bookmarkedItems: ContentItem[] = [
          { title: 'The Shawshank Redemption', type: 'Movie', genre: 'Drama', rating: '9.3', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Pulp Fiction', type: 'Movie', genre: 'Crime Drama', rating: '8.9', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Matrix', type: 'Movie', genre: 'Sci-Fi Action', rating: '8.7', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Fight Club', type: 'Movie', genre: 'Drama Thriller', rating: '8.8', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Bookmarks',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Bookmarks</h2>
                <p className="text-gray-400">Your favorite content saved for quick access</p>
              </div>
              {bookmarkedItems.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bookmarkedItems.map((item) => (
                    <ContentCard key={item.title} item={item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔖</div>
                  <h3 className="text-xl font-bold text-white mb-2">No bookmarks yet</h3>
                  <p className="text-gray-400 mb-6">Bookmark your favorite movies and shows to find them easily</p>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('openPageModal', { detail: 'new-popular' }))}
                    className="btn-primary"
                  >
                    Discover Content
                  </button>
                </div>
              )}
            </div>
          )
        };

      case 'category-action':
        const actionItems: ContentItem[] = [
          { title: 'Mad Max: Fury Road', type: 'Movie', genre: 'Action', rating: '8.1', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'John Wick', type: 'Movie', genre: 'Action', rating: '7.4', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Dark Knight', type: 'Movie', genre: 'Action Crime', rating: '9.0', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Avengers: Endgame', type: 'Movie', genre: 'Action Sci-Fi', rating: '8.4', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Mission: Impossible', type: 'Movie', genre: 'Action Thriller', rating: '7.8', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Die Hard', type: 'Movie', genre: 'Action', rating: '8.2', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Action & Adventure',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Action & Adventure</h2>
                <p className="text-gray-400">High-octane thrills and epic adventures</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {actionItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-comedy':
        const comedyItems: ContentItem[] = [
          { title: 'The Grand Budapest Hotel', type: 'Movie', genre: 'Comedy', rating: '8.1', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Superbad', type: 'Movie', genre: 'Comedy', rating: '7.6', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Hangover', type: 'Movie', genre: 'Comedy', rating: '7.7', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Groundhog Day', type: 'Movie', genre: 'Comedy', rating: '8.0', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Shaun of the Dead', type: 'Movie', genre: 'Comedy Horror', rating: '7.9', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Monty Python and the Holy Grail', type: 'Movie', genre: 'Comedy', rating: '8.2', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Comedy',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Comedy</h2>
                <p className="text-gray-400">Laugh-out-loud moments and feel-good stories</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {comedyItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-drama':
        const dramaItems: ContentItem[] = [
          { title: 'The Shawshank Redemption', type: 'Movie', genre: 'Drama', rating: '9.3', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Forrest Gump', type: 'Movie', genre: 'Drama', rating: '8.8', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Godfather', type: 'Movie', genre: 'Crime Drama', rating: '9.2', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Schindler\'s List', type: 'Movie', genre: 'Historical Drama', rating: '8.9', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Fight Club', type: 'Movie', genre: 'Drama', rating: '8.8', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Good Will Hunting', type: 'Movie', genre: 'Drama', rating: '8.3', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Drama',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Drama</h2>
                <p className="text-gray-400">Compelling stories and emotional journeys</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dramaItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-horror':
        const horrorItems: ContentItem[] = [
          { title: 'Hereditary', type: 'Movie', genre: 'Horror', rating: '7.3', image: 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Get Out', type: 'Movie', genre: 'Horror', rating: '7.7', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Conjuring', type: 'Movie', genre: 'Horror', rating: '7.5', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'It Follows', type: 'Movie', genre: 'Horror', rating: '6.8', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Babadook', type: 'Movie', genre: 'Horror', rating: '6.8', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Midsommar', type: 'Movie', genre: 'Horror', rating: '7.1', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Horror',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Horror</h2>
                <p className="text-gray-400">Spine-chilling tales and supernatural scares</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {horrorItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-romance':
        const romanceItems: ContentItem[] = [
          { title: 'Before Sunrise', type: 'Movie', genre: 'Romance', rating: '8.1', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Eternal Sunshine', type: 'Movie', genre: 'Romance Sci-Fi', rating: '8.3', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'La La Land', type: 'Movie', genre: 'Romance Musical', rating: '8.0', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Notebook', type: 'Movie', genre: 'Romance', rating: '7.8', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Crazy Rich Asians', type: 'Movie', genre: 'Romance Comedy', rating: '7.1', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Silver Linings Playbook', type: 'Movie', genre: 'Romance Drama', rating: '7.7', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Romance',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Romance</h2>
                <p className="text-gray-400">Love stories that touch the heart</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {romanceItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-scifi':
        const scifiItems: ContentItem[] = [
          { title: 'Inception', type: 'Movie', genre: 'Sci-Fi Thriller', rating: '8.8', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Interstellar', type: 'Movie', genre: 'Sci-Fi Drama', rating: '8.6', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Matrix', type: 'Movie', genre: 'Sci-Fi Action', rating: '8.7', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Blade Runner 2049', type: 'Movie', genre: 'Sci-Fi', rating: '8.0', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Arrival', type: 'Movie', genre: 'Sci-Fi Drama', rating: '7.9', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Dune', type: 'Movie', genre: 'Sci-Fi', rating: '8.0', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Sci-Fi & Fantasy',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Sci-Fi & Fantasy</h2>
                <p className="text-gray-400">Imaginative worlds and futuristic adventures</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scifiItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-documentary':
        const documentaryItems: ContentItem[] = [
          { title: 'Won\'t You Be My Neighbor?', type: 'Movie', genre: 'Documentary', rating: '8.4', image: 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Free Solo', type: 'Movie', genre: 'Documentary', rating: '8.2', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Jiro Dreams of Sushi', type: 'Movie', genre: 'Documentary', rating: '7.9', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Act of Killing', type: 'Movie', genre: 'Documentary', rating: '8.2', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Pina', type: 'Movie', genre: 'Documentary', rating: '7.7', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Ai Weiwei: Never Sorry', type: 'Movie', genre: 'Documentary', rating: '7.6', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Documentary',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Documentary</h2>
                <p className="text-gray-400">Real stories from around the world</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documentaryItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      case 'category-animation':
        const animationItems: ContentItem[] = [
          { title: 'Spider-Man: Into the Spider-Verse', type: 'Movie', genre: 'Animation', rating: '8.4', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Your Name', type: 'Movie', genre: 'Animation', rating: '8.4', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'How to Train Your Dragon', type: 'Movie', genre: 'Animation', rating: '8.1', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'The Mitchells vs. the Machines', type: 'Movie', genre: 'Animation', rating: '7.7', image: 'https://images.pexels.com/photos/274506/pexels-photo-274506.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'ParaNorman', type: 'Movie', genre: 'Animation', rating: '7.0', image: 'https://images.pexels.com/photos/163036/fantasy-medieval-armor-sword-163036.jpeg?auto=compress&cs=tinysrgb&w=400' },
          { title: 'Klaus', type: 'Movie', genre: 'Animation', rating: '8.2', image: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=400' }
        ];

        return {
          title: 'Animation',
          content: (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold gradient-text mb-4">Animation</h2>
                <p className="text-gray-400">Animated worlds for all ages</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {animationItems.map((item) => (
                  <ContentCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          )
        };

      default:
        // *** FIX: Added a default case for graceful handling of unknown pageType ***
        return {
          title: 'Page Not Found',
          content: (
            <div className="text-center p-10">
              <h2 className="text-3xl font-bold text-red-500 mb-4">404 - Page Type Not Implemented</h2>
              <p className="text-gray-400">The page type **'{type}'** does not have a defined view.</p>
              <button onClick={onClose} className="mt-6 btn-primary">Close</button>
            </div>
          )
        };
    }
  };

  const pageContent = getPageContent(pageType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass-effect-modal relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl p-8 shadow-2xl transition-all duration-300 transform scale-100"
        onClick={(e) => e.stopPropagation()} // Prevent modal closing when clicking inside
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white bg-red-600 hover:bg-red-700 transition-colors z-10"
          aria-label="Close Modal"
        >
          <X className="w-6 h-6" />
        </button>

        <header className="mb-8 border-b border-gray-700 pb-4">
          <h1 className="text-4xl font-extrabold text-white text-center">{pageContent.title}</h1>
        </header>

        <section className="modal-content">
          {pageContent.content}
        </section>

      </div>
    </div>
  );
};

export default PageModal;