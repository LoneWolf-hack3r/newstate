import React from 'react';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Youtube, href: '#', label: 'YouTube' }
  ];

  const quickLinks = [
    { name: 'Home', href: '#hero' },
    { name: 'About', href: '#about' },
    { name: 'Services', href: '#services' },
    { name: 'Categories', href: '#categories' },
    { name: 'Featured', href: '#featured' },
    { name: 'Live Football', href: '#football' },
    { name: 'Downloads', href: '#downloads' },
    { name: 'Contact', href: '#contact' }
  ];

  const supportLinks = [
    { name: 'Help Center', href: '#', action: 'help' },
    { name: 'Contact Us', href: '#', action: 'contact' },
    { name: 'Privacy Policy', href: '#', action: 'privacy' },
    { name: 'Terms of Service', href: '#', action: 'terms' },
    { name: 'Cookie Policy', href: '#', action: 'cookies' },
    { name: 'Accessibility', href: '#', action: 'accessibility' }
  ];

  const accountLinks = [
    { name: 'Sign In', href: '#', action: 'login' },
    { name: 'Create Account', href: '#', action: 'register' },
    { name: 'Subscription Plans', href: '#', action: 'plans' },
    { name: 'Gift Cards', href: '#', action: 'giftcards' },
    { name: 'Redeem Code', href: '#', action: 'redeem' },
    { name: 'Account Settings', href: '#', action: 'settings' }
  ];

  return (
    <footer className="bg-gradient-to-t from-black to-gray-900 text-white">
      <div className="container-custom py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-3xl font-bold gradient-text mb-2">NEWSTATE</h3>
              <p className="text-gray-400 leading-relaxed max-w-md">
                Your ultimate entertainment destination. Stream movies, discover music, read novels, 
                and watch live football - all in stunning quality across all your devices.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-gray-400">
                <Mail className="w-5 h-5 text-red-500" />
                <span>support@newstate.com</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-400">
                <Phone className="w-5 h-5 text-red-500" />
                <span>0740549734</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-400">
                <MapPin className="w-5 h-5 text-red-500" />
                <span>Dar Es Salaam, Tanzania</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-400">
                <span className="text-sm">Developed and maintained by <a href="https://devora.co.tz" className="text-red-400 hover:text-red-300">Devora Company Limited</a></span>
              </div>
            </div>
            
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-red-600 transition-all duration-300 transform hover:scale-110"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Browse</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-red-500 transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Support</h4>
            <ul className="space-y-3">
              {supportLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('openPageModal', { detail: link.action }));
                    }}
                    className="text-gray-400 hover:text-red-500 transition-colors duration-200 text-sm text-left"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Account</h4>
            <ul className="space-y-3">
              {accountLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => {
                      if (link.action === 'login') {
                        window.dispatchEvent(new CustomEvent('openLoginModal'));
                      } else if (link.action === 'settings') {
                        window.dispatchEvent(new CustomEvent('openProfileModal'));
                      } else {
                        window.dispatchEvent(new CustomEvent('openPageModal', { detail: link.action }));
                      }
                    }}
                    className="text-gray-400 hover:text-red-500 transition-colors duration-200 text-sm text-left"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm">
              &copy; 2025 NEWSTATE. All rights reserved. | Built with passion for entertainment lovers.
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <span>Available on:</span>
              <div className="flex items-center space-x-4">
                <span className="px-3 py-1 bg-gray-800 rounded-lg">iOS</span>
                <span className="px-3 py-1 bg-gray-800 rounded-lg">Android</span>
                <span className="px-3 py-1 bg-gray-800 rounded-lg">Web</span>
                <span className="px-3 py-1 bg-gray-800 rounded-lg">Smart TV</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;