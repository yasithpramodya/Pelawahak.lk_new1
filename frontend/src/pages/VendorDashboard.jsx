import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, BarChart3, Eye, DollarSign, Edit, Trash2 } from 'lucide-react';

export default function VendorDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [ads, setAds] = useState([]);
  const [stats, setStats] = useState({ total: 0, views: 0, bookings: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    basePriceFrom: '',
    basePriceTo: '',
    location: '',
    phoneNumber: '',
    images: [],
  });
  const [previewImages, setPreviewImages] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'vendor') {
      navigate('/login');
      return;
    }
    fetchVendorData();
  }, []);

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      const adsRes = await api.get('/ads/my-ads');
      console.log('Fetched ads:', adsRes.data.data);
      
      const adsList = Array.isArray(adsRes.data.data) ? adsRes.data.data : (adsRes.data.data ? [adsRes.data.data] : []);
      
      setAds(adsList);
      setStats({
        total: adsList.length,
        views: adsRes.data.stats?.totalViews || 0,
        bookings: adsRes.data.stats?.totalBookings || 0,
        revenue: adsRes.data.stats?.totalRevenue || 0,
      });
      console.log('Updated stats:', { total: adsList.length, views: adsRes.data.stats?.totalViews || 0 });
    } catch (error) {
      console.error('Fetch vendor data error:', error);
      toast.error('Failed to fetch vendor data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.images.length > 6) {
      toast.error('Maximum 6 images allowed');
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, { url: reader.result, isPrimary: prev.images.length === 0 }],
        }));
        setPreviewImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEditAd = (ad) => {
    setEditingAd(ad);
    setFormData({
      title: ad.title || '',
      description: ad.description || '',
      category: ad.category || '',
      basePriceFrom: ad.basePriceFrom || '',
      basePriceTo: ad.basePriceTo || '',
      location: ad.location || '',
      phoneNumber: ad.phoneNumber || '',
      images: ad.images || [],
    });
    setPreviewImages(ad.images?.map(img => img.url) || []);
    setShowCreateForm(true);
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.category) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      let response;
      if (editingAd) {
        // Update existing ad
        response = await api.put(`/ads/${editingAd._id}`, {
          ...formData,
          basePriceFrom: formData.basePriceFrom ? parseInt(formData.basePriceFrom) : undefined,
          basePriceTo: formData.basePriceTo ? parseInt(formData.basePriceTo) : undefined,
        });
        toast.success('Ad updated successfully! 🎉');
      } else {
        // Create new ad
        response = await api.post('/ads/create', {
          ...formData,
          basePriceFrom: formData.basePriceFrom ? parseInt(formData.basePriceFrom) : undefined,
          basePriceTo: formData.basePriceTo ? parseInt(formData.basePriceTo) : undefined,
        });
        toast.success('Ad created successfully! 🎉');
      }
      
      console.log('Ad operation response:', response.data);
      
      // Reset form
      setFormData({ 
        title: '', 
        description: '', 
        category: '', 
        basePriceFrom: '', 
        basePriceTo: '', 
        location: '', 
        phoneNumber: '',
        images: [],
      });
      setPreviewImages([]);
      setShowCreateForm(false);
      setEditingAd(null);
      
      // Refresh vendor data to show changes immediately
      await new Promise(resolve => setTimeout(resolve, 100));
      await fetchVendorData();
      
    } catch (error) {
      console.error('Ad operation error:', error);
      const errorMessage = error.response?.data?.message || error.message || `Failed to ${editingAd ? 'update' : 'create'} ad`;
      toast.error(errorMessage);
    }
  };

  const handleDeleteAd = async (adId) => {
    if (window.confirm('Are you sure? This action cannot be undone.')) {
      try {
        await api.delete(`/ads/${adId}`);
        toast.success('Ad deleted successfully');
        await fetchVendorData(); // Refresh the list after deletion
      } catch (error) {
        console.error('Delete ad error:', error);
        toast.error('Failed to delete ad');
      }
    }
  };

  if (!user || user.role !== 'vendor') {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="heading-large mb-2">Vendor Dashboard</h1>
          <p className="text-gray-600">Manage your wedding service listings</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Ads</p>
                <p className="text-3xl font-bold">{stats.total}</p>
              </div>
              <Plus className="text-yellow-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Views</p>
                <p className="text-3xl font-bold">{stats.views}</p>
              </div>
              <Eye className="text-blue-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Bookings</p>
                <p className="text-3xl font-bold">{stats.bookings}</p>
              </div>
              <BarChart3 className="text-green-600" size={32} />
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Revenue</p>
                <p className="text-3xl font-bold">LKR {stats.revenue.toLocaleString()}</p>
              </div>
              <DollarSign className="text-purple-600" size={32} />
            </div>
          </div>
        </div>

        {/* Create Ad Button */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn-primary mb-8 flex items-center gap-2"
        >
          <Plus size={20} /> Create New Ad
        </button>

        {/* Create Ad Form */}
        {showCreateForm && (
          <div className="card p-8 mb-8">
            <h2 className="heading-medium mb-6">{editingAd ? 'Edit Ad' : 'Create New Ad'}</h2>
            <form onSubmit={handleCreateAd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Wedding Photography Services"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Describe your service"
                  rows="4"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select Category</option>
                  <option value="Photography/Videography">Photography/Videography</option>
                  <option value="Catering">Catering</option>
                  <option value="Wedding Halls">Wedding Halls</option>
                  <option value="Decorations">Decorations</option>
                  <option value="Makeup Artist">Makeup Artist</option>
                  <option value="Wedding Cars">Wedding Cars</option>
                  <option value="Wedding Dress">Wedding Dress</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Price From (LKR)</label>
                  <input
                    type="number"
                    value={formData.basePriceFrom}
                    onChange={(e) => setFormData({ ...formData, basePriceFrom: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="50000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Price To (LKR)</label>
                  <input
                    type="number"
                    value={formData.basePriceTo}
                    onChange={(e) => setFormData({ ...formData, basePriceTo: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="200000"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Colombo, Sri Lanka"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="+94712345678"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Photos (Max 6 images)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  disabled={formData.images.length >= 6}
                />
                <p className="text-xs text-gray-500 mt-1">Supported formats: JPG, PNG, GIF, WebP</p>
              </div>
              {previewImages.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">Image Preview</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {previewImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                        {index === 0 && (
                          <span className="absolute bottom-1 left-1 bg-green-500 text-white text-xs px-2 py-1 rounded">
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">
                  {editingAd ? 'Update Ad' : 'Create Ad'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingAd(null);
                    setFormData({ 
                      title: '', 
                      description: '', 
                      category: '', 
                      basePriceFrom: '', 
                      basePriceTo: '', 
                      location: '', 
                      phoneNumber: '',
                      images: [],
                    });
                    setPreviewImages([]);
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                💡 Tip: Make sure all fields are filled correctly. Check browser console (F12) for detailed error messages.
              </p>
            </form>
          </div>
        )}

        {/* My Ads */}
        <div className="card p-8">
          <h2 className="heading-medium mb-6">My Ads</h2>
          {loading ? (
            <p>Loading...</p>
          ) : ads.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <p>No ads yet. Create your first ad to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ads.map((ad) => (
                <div key={ad._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  {ad.images && ad.images.length > 0 && (
                    <div className="mb-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {ad.images.map((image, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={image.url}
                              alt={`Ad gallery ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg"
                            />
                            {image.isPrimary && (
                              <span className="absolute top-1 right-1 bg-green-500 text-white text-xs px-2 py-1 rounded">
                                Primary
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{ad.title}</h3>
                      <p className="text-gray-600 mt-2">{ad.description}</p>
                      <div className="flex gap-6 mt-3 text-sm text-gray-600 flex-wrap">
                        <span>Category: {ad.category}</span>
                        <span>Price: LKR {ad.basePriceFrom ? `${ad.basePriceFrom}-${ad.basePriceTo}` : '0'}</span>
                        <span>Status: {ad.isApproved ? '✅ Approved' : '⏳ Pending'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditAd(ad)}
                        className="text-blue-600 hover:bg-blue-50 p-2 rounded"
                      >
                        <Edit size={20} />
                      </button>
                      <button
                        onClick={() => handleDeleteAd(ad._id)}
                        className="text-red-600 hover:bg-red-50 p-2 rounded"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
