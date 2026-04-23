import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CreditCard, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const [searchParams] = useSearchParams();
  const [gateway, setGateway] = useState('stripe');
  const paymentType = searchParams.get('type') || 'unlock';
  const amount = searchParams.get('amount') || '1.5';

  const handlePayment = async () => {
    try {
      if (gateway === 'stripe') {
        // Create Stripe payment session
        const response = await fetch('/api/payments/subscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            planDays: paymentType === 'unlock' ? 1 : 30,
            gateway: 'stripe'
          })
        });

        const data = await response.json();
        if (data.sessionUrl) {
          window.location.href = data.sessionUrl;
        } else {
          toast.error('Failed to create payment session');
        }
      } else if (gateway === 'payhhere') {
        // PayHere integration - for now show a message
        toast.info('PayHere integration coming soon. Please use Stripe.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-pink-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="card p-8 shadow-lg">
          <h1 className="heading-medium text-center mb-2">Secure Payment</h1>
          <p className="text-center text-gray-600 mb-8">Choose your preferred payment method</p>

          {/* Payment Details */}
          <div className="bg-gray-50 p-6 rounded-lg mb-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-700">Payment Type:</span>
              <span className="font-semibold capitalize">{paymentType}</span>
            </div>
            <div className="flex justify-between items-center border-b pb-4 mb-4">
              <span className="text-gray-700">Amount:</span>
              <span className="text-2xl font-bold text-yellow-600">${amount}</span>
            </div>
          </div>

          {/* Gateway Selection */}
          <div className="space-y-4 mb-8">
            <label className={`block p-4 rounded-lg border-2 cursor-pointer transition ${
              gateway === 'stripe'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-gray-200 hover:border-yellow-500'
            }`}>
              <input
                type="radio"
                name="gateway"
                value="stripe"
                checked={gateway === 'stripe'}
                onChange={(e) => setGateway(e.target.value)}
                className="mr-3"
              />
              <CreditCard className="inline mr-3 text-blue-600" size={24} />
              <span className="font-semibold">Stripe (International Cards)</span>
              <p className="text-sm text-gray-600 mt-1">Visa, Mastercard, American Express</p>
            </label>

            <label className={`block p-4 rounded-lg border-2 cursor-pointer transition ${
              gateway === 'payhhere'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-gray-200 hover:border-yellow-500'
            }`}>
              <input
                type="radio"
                name="gateway"
                value="payhhere"
                checked={gateway === 'payhhere'}
                onChange={(e) => setGateway(e.target.value)}
                className="mr-3"
              />
              <Smartphone className="inline mr-3 text-green-600" size={24} />
              <span className="font-semibold">PayHere (Sri Lanka)</span>
              <p className="text-sm text-gray-600 mt-1">LKR ৳ {(amount * 330).toFixed(0)} - Best for local payments</p>
            </label>
          </div>

          {/* Payment Button */}
          <button
            onClick={handlePayment}
            className="w-full btn-primary py-3 font-semibold text-lg mb-4"
          >
            Proceed to Payment
          </button>

          {/* Security Badge */}
          <div className="text-center">
            <p className="text-sm text-gray-600">🔒 Your payment is secure and encrypted</p>
          </div>
        </div>
      </div>
    </div>
  );
}
