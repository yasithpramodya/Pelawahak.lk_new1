import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Crown, Check, Star, Zap, Heart, Phone, TrendingUp } from 'lucide-react';

export default function PremiumPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [loading, setLoading] = useState(false);

  const plans = {
    monthly: {
      name: 'Monthly Premium',
      price: 1500, // LKR
      usdPrice: 4.5,
      days: 30,
      features: [
        'Unlimited profile views',
        'See contact numbers',
        'Priority matching',
        'Unlimited ad posting',
        'Premium support',
        'Advanced filters'
      ]
    },
    quarterly: {
      name: 'Quarterly Premium',
      price: 4000, // LKR
      usdPrice: 12,
      days: 90,
      features: [
        'All monthly features',
        '25% discount',
        'Featured profile placement',
        'Monthly matchmaking report',
        'Priority customer support'
      ]
    },
    yearly: {
      name: 'Yearly Premium',
      price: 15000, // LKR
      usdPrice: 45,
      days: 365,
      features: [
        'All quarterly features',
        '50% discount',
        'VIP matchmaking service',
        'Personal relationship advisor',
        'Exclusive events access'
      ]
    }
  };

  const handleSubscribe = async (planKey) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const plan = plans[planKey];
      const response = await api.post('/payments/subscribe', {
        planDays: plan.days,
        gateway: 'stripe' // Default to Stripe for now
      });

      if (response.data.sessionUrl) {
        // Redirect to Stripe checkout
        window.location.href = response.data.sessionUrl;
      } else {
        toast.error('Payment session creation failed');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      toast.error('Failed to create subscription. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayHereSubscribe = async (planKey) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const plan = plans[planKey];
      const response = await api.post('/payments/subscribe', {
        planDays: plan.days,
        gateway: 'payhere'
      });

      if (response.data.success && response.data.paymentData) {
        // Create a form to submit to PayHere
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = 'https://sandbox.payhere.lk/pay/checkout'; // Use production URL in production

        // Add payment data as hidden fields
        Object.keys(response.data.paymentData).forEach(key => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = response.data.paymentData[key];
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        toast.error('Failed to create PayHere payment');
      }
    } catch (error) {
      console.error('PayHere subscription error:', error);
      toast.error('Failed to create PayHere payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-pink-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 to-pink-400 rounded-full mb-6">
            <Crown className="text-white" size={32} />
          </div>
          <h1 className="heading-large mb-4">Upgrade to Premium</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Unlock unlimited access to all features and find your perfect match faster
          </p>
        </div>

        {/* Current Status */}
        {user?.isPremium && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8 text-center">
            <div className="flex items-center justify-center mb-2">
              <Star className="text-green-600 mr-2" size={20} />
              <span className="font-semibold text-green-800">Premium Member</span>
            </div>
            <p className="text-green-700">
              Your premium access expires on {new Date(user.premiumExpiresAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {Object.entries(plans).map(([key, plan]) => (
            <div
              key={key}
              className={`card p-8 relative ${
                selectedPlan === key ? 'ring-2 ring-yellow-500' : ''
              }`}
            >
              {key === 'yearly' && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-yellow-400 to-pink-400 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Best Value
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-yellow-600">LKR {plan.price.toLocaleString()}</span>
                  <p className="text-gray-600">({plan.days} days)</p>
                </div>
                <p className="text-sm text-gray-500">≈ ${plan.usdPrice} USD</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="text-green-500 mr-3 flex-shrink-0" size={18} />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-3">
                <button
                  onClick={() => handleSubscribe(key)}
                  disabled={loading}
                  className="w-full btn-primary py-3 font-semibold flex items-center justify-center"
                >
                  {loading ? 'Processing...' : (
                    <>
                      <Zap className="mr-2" size={18} />
                      Subscribe with Stripe
                    </>
                  )}
                </button>

                <button
                  onClick={() => handlePayHereSubscribe(key)}
                  disabled={loading}
                  className="w-full btn-secondary py-3 font-semibold flex items-center justify-center"
                >
                  Pay with PayHere (LKR)
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Benefits */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">Why Go Premium?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="text-yellow-600" size={24} />
              </div>
              <h3 className="font-semibold mb-2">Unlimited Matches</h3>
              <p className="text-gray-600 text-sm">View unlimited profiles and send unlimited interests</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="text-pink-600" size={24} />
              </div>
              <h3 className="font-semibold mb-2">Contact Details</h3>
              <p className="text-gray-600 text-sm">See phone numbers and contact information</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
              <h3 className="font-semibold mb-2">Priority Matching</h3>
              <p className="text-gray-600 text-sm">Get matched with compatible partners faster</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="text-green-600" size={24} />
              </div>
              <h3 className="font-semibold mb-2">Premium Support</h3>
              <p className="text-gray-600 text-sm">Get help from our relationship experts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}