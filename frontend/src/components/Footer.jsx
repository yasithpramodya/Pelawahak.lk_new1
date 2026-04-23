import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 mt-16">
      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <h3 className="text-2xl font-bold mb-4">
            <span className="text-yellow-400">Pala</span>
            <span className="text-pink-300">wa</span>
            <span className="text-yellow-400">hak</span>
          </h3>
          <p className="text-gray-400">
            Your complete wedding planning and matchmaking platform for Sri Lanka.
          </p>
        </div>

        {/* Links */}
        <div>
          <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-gray-400">
            <li>
              <Link to="/" className="hover:text-yellow-400 transition">
                Home
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-yellow-400 transition">
                Services
              </Link>
            </li>
            <li>
              <Link to="/find-partner" className="hover:text-yellow-400 transition">
                Find Partner
              </Link>
            </li>
          </ul>
        </div>

        {/* Info */}
        <div>
          <h4 className="text-lg font-semibold mb-4">Contact</h4>
          <ul className="space-y-2 text-gray-400">
            <li className="flex items-center space-x-2">
              <Phone size={18} />
              <span>+94 11 234 5678</span>
            </li>
            <li className="flex items-center space-x-2">
              <Mail size={18} />
              <span>info@pelawahak.lk</span>
            </li>
            <li className="flex items-center space-x-2">
              <MapPin size={18} />
              <span>Colombo, Sri Lanka</span>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h4 className="text-lg font-semibold mb-4">Follow Us</h4>
          <div className="flex space-x-4">
            <a href="#" className="text-gray-400 hover:text-yellow-400 transition">
              <Facebook size={24} />
            </a>
            <a href="#" className="text-gray-400 hover:text-yellow-400 transition">
              <Instagram size={24} />
            </a>
            <a href="#" className="text-gray-400 hover:text-yellow-400 transition">
              <Twitter size={24} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
        <p>&copy; 2024 Pelawahak.lk. All rights reserved.</p>
      </div>
    </footer>
  );
}
