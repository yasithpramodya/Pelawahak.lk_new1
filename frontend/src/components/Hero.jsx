import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';

export default function Hero() {
  return (
    <div className="relative bg-gradient-to-r from-yellow-50 via-pink-50 to-yellow-50 min-h-[600px] flex items-center">
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-yellow-200 rounded-full opacity-20"></div>
      <div className="absolute bottom-10 right-10 w-32 h-32 bg-pink-200 rounded-full opacity-20"></div>

      <div className="max-w-7xl mx-auto px-4 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="animate-fade-in-up">
            <h1 className="heading-large mb-6">
              Your Perfect <span className="text-yellow-600">Wedding</span> Journey
            </h1>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Find the perfect wedding services and discover your life partner all in one place. 
              Pelawahak makes planning your special day easier than ever.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/services" className="btn-primary flex items-center justify-center space-x-2">
                <ShoppingBag size={20} />
                <span>Browse Services</span>
              </Link>
              <Link to="/find-partner" className="btn-secondary flex items-center justify-center space-x-2">
                <Heart size={20} />
                <span>Find Your Match</span>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-12">
              <div>
                <h3 className="text-3xl font-bold text-yellow-600">500+</h3>
                <p className="text-gray-600">Vendors</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-yellow-600">1000+</h3>
                <p className="text-gray-600">Users</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-yellow-600">4.8★</h3>
                <p className="text-gray-600">Rating</p>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="relative h-96 md:h-full">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-200 to-pink-200 rounded-2xl opacity-30 blur-3xl"></div>
            <div className="relative h-full bg-white rounded-2xl shadow-wedding flex items-center justify-center">
              <div className="text-center">
                <Heart className="mx-auto mb-4 text-yellow-600" size={64} />
                <p className="text-gray-500">Your Journey Starts Here...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
