import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Heart, MapPin, Cake, Search } from 'lucide-react';

export default function FindPartner() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [partners, setPartners] = useState([]);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    age: '',
    religion: '',
    location: '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchPartners();
  }, [user]);

  const fetchPartners = async () => {
    try {
      const response = await api.get('/partners');
      setPartners(response.data.data || []);
      setFilteredPartners(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load partners');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    let filtered = partners;
    if (filters.age) filtered = filtered.filter(p => p.age >= filters.age);
    if (filters.religion) filtered = filtered.filter(p => p.religion === filters.religion);
    if (filters.location) filtered = filtered.filter(p => p.location?.toLowerCase().includes(filters.location.toLowerCase()));
    setFilteredPartners(filtered);
  };

  const handleInterest = async (partnerId) => {
    try {
      await api.post(`/interests`, { targetUserId: partnerId });
      toast.success('Interest sent!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send interest');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-soft-pink">
        <div className="text-center card p-12">
          <h2 className="heading-medium mb-4">Sign in to Find Your Partner</h2>
          <p className="text-gray-600 mb-6">Search and connect with potential matches</p>
          <button onClick={() => navigate('/login')} className="btn-primary">
            Log In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="heading-large mb-2">Find Your Life Partner</h1>
        <p className="text-gray-600 mb-8">Browse profiles and connect with potential matches</p>

        {/* Filters */}
        <div className="card p-6 mb-8">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Search size={20} /> Filter Partners
          </h3>
          <div className="grid md:grid-cols-4 gap-4">
            <input
              type="number"
              placeholder="Minimum Age"
              value={filters.age}
              onChange={(e) => setFilters({ ...filters, age: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Religion"
              value={filters.religion}
              onChange={(e) => setFilters({ ...filters, religion: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Location"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            />
            <button onClick={handleFilter} className="btn-primary">
              Apply Filters
            </button>
          </div>
        </div>

        {/* Partners Grid */}
        {loading ? (
          <div className="text-center py-12">Loading partners...</div>
        ) : filteredPartners.length === 0 ? (
          <div className="text-center py-12 card">
            <p className="text-gray-600">No profiles found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {filteredPartners.map((partner) => (
              <div key={partner._id} className="card overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gradient-to-br from-yellow-100 to-pink-100"></div>
                <div className="p-6">
                  <h3 className="font-semibold text-lg mb-2">{partner.name}, {partner.age}</h3>
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <p className="flex items-center gap-2">
                      <MapPin size={16} /> {partner.location || 'Not specified'}
                    </p>
                    <p className="flex items-center gap-2">
                      <Cake size={16} /> {partner.religion || 'Not specified'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/profile/${partner._id}`)}
                      className="flex-1 btn-secondary py-2"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => handleInterest(partner._id)}
                      className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600"
                    >
                      <Heart size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
