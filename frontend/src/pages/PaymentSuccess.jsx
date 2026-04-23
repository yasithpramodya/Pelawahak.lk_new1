import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const gateway = searchParams.get('gateway');
  const orderId = searchParams.get('order_id');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (sessionId && gateway === 'stripe') {
        // Verify Stripe payment
        setVerifying(true);
        try {
          const response = await api.post('/payments/verify-stripe', { sessionId });
          if (response.data.success) {
            setVerified(true);
            toast.success('Payment successful! Welcome to Premium!');
          } else {
            toast.error('Payment verification failed');
          }
        } catch (error) {
          console.error('Verification error:', error);
          toast.error('Payment verification failed');
        } finally {
          setVerifying(false);
        }
      } else if (gateway === 'payhere' && orderId) {
        // PayHere payments are verified via webhook, so we just show success
        setVerified(true);
        toast.success('Payment successful! Welcome to Premium!');
      }
    };

    verifyPayment();
  }, [sessionId, gateway, orderId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center py-12">
      <div className="max-w-md mx-auto px-4 text-center">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            {verifying ? (
              <Loader className="text-green-600 animate-spin" size={32} />
            ) : verified ? (
              <CheckCircle className="text-green-600" size={32} />
            ) : (
              <XCircle className="text-red-600" size={32} />
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {verifying ? 'Verifying Payment...' : verified ? 'Payment Successful!' : 'Payment Verification Failed'}
          </h1>
          <p className="text-gray-600 mb-6">
            {verifying
              ? 'Please wait while we verify your payment...'
              : verified
                ? 'Thank you for upgrading to Premium! Your account has been upgraded and you now have access to all premium features.'
                : 'There was an issue verifying your payment. Please contact support if the issue persists.'
            }
          </p>

          {verified && (
            <div className="space-y-3">
              <Link
                to="/dashboard"
                className="block w-full btn-primary py-3 font-semibold"
              >
                Go to Dashboard
              </Link>
              <Link
                to="/find-partner"
                className="block w-full btn-secondary py-3 font-semibold"
              >
                Start Finding Matches
              </Link>
            </div>
          )}

          {!verifying && !verified && (
            <div className="space-y-3">
              <Link
                to="/premium"
                className="block w-full btn-primary py-3 font-semibold"
              >
                Try Again
              </Link>
              <Link
                to="/dashboard"
                className="block w-full btn-secondary py-3 font-semibold"
              >
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}