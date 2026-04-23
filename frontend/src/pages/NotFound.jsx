import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-pink-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-yellow-600 mb-4">404</h1>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-600 mb-8">Sorry, the page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary inline-flex items-center space-x-2">
          <Home size={20} />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
