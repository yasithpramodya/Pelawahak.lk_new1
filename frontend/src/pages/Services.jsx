import React, { useState, useEffect } from 'react';
import { Filter, MapPin, Zap } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const categories = [
  'Wedding Cars',
  'Photography/Videography',
  'Wedding Dress',
  'Makeup Artist',
  'Catering',
  'Wedding Halls',
  'Decorations',
];

export default function Services() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchAds();
  }, [category, location, sortBy, page]);

  const fetchAds = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (location) params.append('location', location);
      params.append('sortBy', sortBy);
      params.append('page', page);
      params.append('limit', 12);

      const response = await api.get(`/ads?${params.toString()}`);
      setAds(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load services');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-50 to-pink-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="heading-large mb-2">Wedding Services Marketplace</h1>
          <p className="text-gray-600">Find the perfect vendors for your special day</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="md:col-span-1">
            <div className="card p-6 sticky top-20">
              <h3 className="font-semibold mb-4 flex items-center space-x-2">
                <Filter size={20} />
                <span>Filter</span>
              </h3>

              {/* Category */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="City or district"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-medium mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="featured">Featured</option>
                </select>
              </div>
            </div>
          </div>

          {/* Services Grid */}
          <div className="md:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="card h-64 animate-pulse bg-gray-200"></div>
                ))}
              </div>
            ) : ads.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-gray-600">No services found matching your criteria</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ads.map((ad) => (
                  <Link key={ad._id} to={`/ads/${ad._id}`} className="card overflow-hidden hover:scale-105 transition-transform">
                    {/* Image */}
                    <div className="h-48 bg-gradient-to-r from-yellow-200 to-pink-200 relative overflow-hidden">
                      {ad.images[0] ? (
                        <img
                          src={ad.images[0].url}
                          alt={ad.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-gray-400">No image</span>
                        </div>
                      )}
                      {ad.isFeatured && (
                        <div className="absolute top-2 right-2 bg-yellow-600 text-white px-3 py-1 rounded-full text-sm flex items-center space-x-1">
                          <Zap size={14} />
                          <span>Featured</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs text-yellow-600 font-semibold uppercase">
                            {ad.category}
                          </p>
                          <h3 className="font-semibold text-gray-900 line-clamp-2">
                            {ad.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {ad.description}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center justify-between mb-3 text-sm">
                        <span className="text-yellow-600 font-semibold">
                          ★ {ad.averageRating.toFixed(1)}
                        </span>
                        <span className="text-gray-600">
                          ({ad.reviewsCount} reviews)
                        </span>
                      </div>

                      {/* Price */}
                      <div className="border-t pt-3">
                        {ad.basePriceFrom && ad.basePriceTo ? (
                          <p className="text-yellow-600 font-bold">
                            LKR {ad.basePriceFrom.toLocaleString()} - {ad.basePriceTo.toLocaleString()}
                          </p>
                        ) : (
                          <p className="text-gray-600 text-sm">Contact for price</p>
                        )}
                      </div>

                      {/* Location */}
                      <div className="mt-3 flex items-center space-x-2 text-sm text-gray-600">
                        <MapPin size={14} />
                        <span>{ad.location}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
