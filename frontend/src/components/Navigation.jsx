import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Heart, ShoppingBag, LogOut, LayoutDashboard, Crown } from 'lucide-react';
import useAuthStore from '../context/authStore';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold">
              <span className="text-yellow-600">Pala</span>
              <span className="text-pink-400">wa</span>
              <span className="text-yellow-600">hak</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/services" className="text-gray-700 hover:text-yellow-600 transition">
              Services
            </Link>
            <Link to="/find-partner" className="text-gray-700 hover:text-yellow-600 transition flex items-center space-x-1">
              <Heart size={18} />
              <span>Find Partner</span>
            </Link>
            <Link to="/premium" className="text-yellow-600 hover:text-yellow-700 transition font-semibold flex items-center space-x-1">
              <Crown size={18} />
              <span>Premium</span>
            </Link>

            {user ? (
              <div className="flex items-center space-x-4">
                {user.role === 'vendor' && (
                  <Link
                    to="/vendor-dashboard"
                    className="btn-secondary text-sm"
                  >
                    My Ads
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link to="/admin" className="text-red-600 hover:text-red-700">
                    <LayoutDashboard size={20} />
                  </Link>
                )}

                <Link
                  to="/dashboard"
                  className="btn-primary text-sm"
                >
                  {user.role === 'vendor' ? 'Vendor Dashboard' : 'Dashboard'}
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 transition"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="btn-secondary text-sm">
                  Login
                </Link>
                <Link to="/signup" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-4">
            <Link
              to="/services"
              className="block text-gray-700 hover:text-yellow-600 py-2"
              onClick={() => setIsOpen(false)}
            >
              Services
            </Link>
            <Link
              to="/find-partner"
              className="block text-gray-700 hover:text-yellow-600 py-2"
              onClick={() => setIsOpen(false)}
            >
              Find Partner
            </Link>
            <Link
              to="/premium"
              className="block text-yellow-600 hover:text-yellow-700 py-2 font-semibold flex items-center space-x-1"
              onClick={() => setIsOpen(false)}
            >
              <Crown size={18} />
              <span>Premium</span>
            </Link>

            {user ? (
              <>
                {user.role === 'vendor' && (
                  <Link
                    to="/vendor-dashboard"
                    className="block btn-secondary text-sm py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    My Ads
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="block btn-primary text-sm py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left btn-danger text-sm py-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block btn-secondary text-sm py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="block btn-primary text-sm py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
