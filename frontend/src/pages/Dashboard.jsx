import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Heart, Lock, Grid, Settings, LogOut, Send, Reply } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState({ sent: 0, received: 0, unlocked: 0 });
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const interestsRes = await api.get('/interests/my-interests');
      setInterests(interestsRes.data.data || []);
      setStats({
        sent: interestsRes.data.stats?.sent || 0,
        received: interestsRes.data.stats?.received || 0,
        unlocked: interestsRes.data.stats?.unlocked || 0,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (interestId, accepted) => {
    try {
      await api.put(`/interests/${interestId}`, { accepted });
      toast.success(accepted ? 'Interest accepted!' : 'Interest declined');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to respond');
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <div className="card p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-pink-400 mx-auto mb-3"></div>
                <h3 className="font-semibold">{user.name}</h3>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>

              <nav className="space-y-2">
                <button className="w-full text-left px-4 py-2 rounded-lg bg-yellow-100 text-yellow-600 font-semibold">
                  <Heart className="inline mr-2" size={18} />
                  My Profile
                </button>
                <button onClick={() => navigate('/find-partner')} className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
                  <Lock className="inline mr-2" size={18} />
                  Browse Profiles
                </button>
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
                  <Grid className="inline mr-2" size={18} />
                  My Interests
                </button>
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 text-gray-700">
                  <Settings className="inline mr-2" size={18} />
                  Settings
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="w-full text-left px-4 py-2 rounded-lg hover:bg-red-100 text-red-600 mt-4"
                >
                  <LogOut className="inline mr-2" size={18} />
                  Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-3">
            <div className="card p-8 mb-8">
              <h2 className="heading-medium mb-6">Welcome Back, {user.name}!</h2>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 p-6 rounded-lg">
                  <Send className="text-yellow-600 mb-2" size={24} />
                  <h3 className="font-semibold mb-1">Sent Interests</h3>
                  <p className="text-2xl font-bold text-yellow-600">{stats.sent}</p>
                </div>
                <div className="bg-gradient-to-br from-pink-100 to-pink-50 p-6 rounded-lg">
                  <Reply className="text-pink-600 mb-2" size={24} />
                  <h3 className="font-semibold mb-1">Received Interests</h3>
                  <p className="text-2xl font-bold text-pink-600">{stats.received}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-100 to-purple-50 p-6 rounded-lg">
                  <Lock className="text-purple-600 mb-2" size={24} />
                  <h3 className="font-semibold mb-1">Unlocked Profiles</h3>
                  <p className="text-2xl font-bold text-purple-600">{stats.unlocked}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Recent Interests</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : interests.length === 0 ? (
                  <p className="text-gray-600">No interests yet</p>
                ) : (
                  <div className="space-y-3">
                    {interests.slice(0, 5).map((interest) => (
                      <div key={interest._id} className="flex justify-between items-center border-b pb-3">
                        <div>
                          <p className="font-semibold">{interest.senderName}</p>
                          <p className="text-sm text-gray-600">{new Date(interest.createdAt).toLocaleDateString()}</p>
                        </div>
                        {interest.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRespond(interest._id, true)}
                              className="px-3 py-1 bg-green-500 text-white rounded text-sm"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleRespond(interest._id, false)}
                              className="px-3 py-1 bg-red-500 text-white rounded text-sm"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
