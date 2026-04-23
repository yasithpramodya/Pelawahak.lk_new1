import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../context/authStore';
import { Users, ShoppingCart, DollarSign, AlertCircle, Check, X } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [pendingAds, setPendingAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, adsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/ads/pending?limit=5'),
      ]);
      setStats(statsRes.data.data);
      setPendingAds(adsRes.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAd = async (adId) => {
    try {
      await api.put(`/admin/ads/${adId}/approve`);
      toast.success('Ad approved');
      setPendingAds(pendingAds.filter(ad => ad._id !== adId));
    } catch (error) {
      toast.error('Failed to approve ad');
    }
  };

  const handleRejectAd = async (adId) => {
    try {
      await api.put(`/admin/ads/${adId}/reject`);
      toast.success('Ad rejected');
      setPendingAds(pendingAds.filter(ad => ad._id !== adId));
    } catch (error) {
      toast.error('Failed to reject ad');
    }
  };

  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="heading-large mb-8">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Users</p>
                <p className="text-3xl font-bold">{stats?.totalUsers || 0}</p>
              </div>
              <Users className="text-blue-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Pending Ads</p>
                <p className="text-3xl font-bold">{stats?.pendingAds || 0}</p>
              </div>
              <AlertCircle className="text-yellow-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Revenue</p>
                <p className="text-3xl font-bold">LKR {stats?.totalRevenue || 0}</p>
              </div>
              <DollarSign className="text-green-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Ads</p>
                <p className="text-3xl font-bold">{stats?.totalAds || 0}</p>
              </div>
              <ShoppingCart className="text-purple-600" size={32} />
            </div>
          </div>
        </div>

        {/* Management Sections */}
        <div className="grid md:grid-cols-1 gap-6">
          <div className="card p-8">
            <h2 className="heading-medium mb-6">Pending Ads Approval</h2>
            {pendingAds.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                <p>No pending ads</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingAds.map((ad) => (
                  <div key={ad._id} className="border rounded-lg p-4 flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{ad.title}</h3>
                      <p className="text-sm text-gray-600">{ad.description}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        By: {ad.vendorId?.businessName || ad.vendorId?.name}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApproveAd(ad._id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
                      >
                        <Check size={18} /> Approve
                      </button>
                      <button
                        onClick={() => handleRejectAd(ad._id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700"
                      >
                        <X size={18} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
