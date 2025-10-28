import React from 'react';
import { Download, Smartphone, Monitor, Globe, Star, Check } from 'lucide-react';

const Downloads = () => {
  const downloadOptions = [
    {
      platform: 'Web Browser',
      icon: Globe,
      description: 'Access NEWSTATE directly from your browser',
      features: ['No download required', 'Works on any device', 'Instant access', 'HD streaming'],
      buttonText: 'Open in Browser',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      platform: 'Mobile App',
      icon: Smartphone,
      description: 'Download our mobile app for on-the-go entertainment',
      features: ['Offline downloads', 'Push notifications', 'Background play', '4K streaming'],
      buttonText: 'Download App',
      color: 'from-green-500 to-emerald-500'
    },
    {
      platform: 'Desktop App',
      icon: Monitor,
      description: 'Enhanced desktop experience with advanced features',
      features: ['4K/8K streaming', 'Multi-monitor support', 'Keyboard shortcuts', 'Hardware acceleration'],
      buttonText: 'Download Desktop',
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <section className="py-16 bg-black">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Get Started Today
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Choose your preferred way to access NEWSTATE and start streaming unlimited entertainment
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {downloadOptions.map((option, index) => (
            <div
              key={index}
              className="bg-gray-900/50 rounded-2xl p-8 hover:bg-gray-800/50 transition-colors duration-300 border border-gray-800"
            >
              <div className="text-center space-y-6">
                <div className={`w-20 h-20 bg-gradient-to-br ${option.color} rounded-2xl flex items-center justify-center mx-auto`}>
                  <option.icon className="w-10 h-10 text-white" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{option.platform}</h3>
                  <p className="text-gray-400 text-sm">{option.description}</p>
                </div>

                <div className="space-y-3">
                  {option.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center justify-center space-x-2">
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('downloadApp', { detail: option }))}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {option.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* App Store Badges */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-6">Available on All Platforms</h3>
          <div className="flex justify-center space-x-6">
            <div className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
              <div className="text-center">
                <Smartphone className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white font-semibold text-sm">App Store</div>
                <div className="text-gray-400 text-xs">iOS</div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
              <div className="text-center">
                <Smartphone className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white font-semibold text-sm">Google Play</div>
                <div className="text-gray-400 text-xs">Android</div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
              <div className="text-center">
                <Monitor className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white font-semibold text-sm">Microsoft Store</div>
                <div className="text-gray-400 text-xs">Windows</div>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
              <div className="text-center">
                <Monitor className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white font-semibold text-sm">Mac App Store</div>
                <div className="text-gray-400 text-xs">macOS</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-red-500 mb-2">50M+</div>
            <div className="text-gray-400 text-sm">Downloads</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-500 mb-2">4.8</div>
            <div className="flex items-center justify-center mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
              ))}
            </div>
            <div className="text-gray-400 text-sm">App Rating</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-500 mb-2">99.9%</div>
            <div className="text-gray-400 text-sm">Uptime</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-500 mb-2">24/7</div>
            <div className="text-gray-400 text-sm">Support</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Downloads;