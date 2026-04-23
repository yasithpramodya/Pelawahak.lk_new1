import Stripe from 'stripe';
import axios from 'axios';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create Stripe checkout session
export const createStripeCheckoutSession = async (amount, currency = 'USD') => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: 'Pelawahak Premium Access',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancelled`,
    });

    return session;
  } catch (error) {
    throw new Error(`Stripe error: ${error.message}`);
  }
};

// Process PayHere payment (Sri Lanka)
export const createPayHerePayment = async (amount, orderId, customerId, email, phone) => {
  try {
    const merchantId = process.env.PAYHHERE_MERCHANT_ID;
    const merchantSecret = process.env.PAYHHERE_MERCHANT_SECRET;

    if (!merchantId || !merchantSecret) {
      throw new Error('PayHere credentials not configured');
    }

    // PayHere payment data for form submission
    const paymentData = {
      merchant_id: merchantId,
      return_url: `${process.env.FRONTEND_URL}/payment-success?gateway=payhere&order_id=${orderId}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancelled`,
      notify_url: `${process.env.BACKEND_URL}/api/payments/payhere-webhook`,
      order_id: orderId,
      items: 'Pelawahak Premium Access',
      amount: amount.toFixed(2),
      currency: 'LKR',
      first_name: customerId.split(' ')[0] || customerId,
      last_name: customerId.split(' ')[1] || '',
      email: email,
      phone: phone,
      address: '',
      city: '',
      country: 'Sri Lanka',
    };

    // Generate PayHere hash for security
    const hashString = `${merchantId}${orderId}${amount.toFixed(2)}${paymentData.currency}${paymentData.first_name}${paymentData.last_name}${email}${phone}${paymentData.address}${paymentData.city}${paymentData.country}${merchantSecret}`;
    const crypto = await import('crypto');
    const hash = crypto.default.createHash('md5').update(hashString).digest('hex').toUpperCase();

    paymentData.hash = hash;

    return paymentData;
  } catch (error) {
    throw new Error(`PayHere error: ${error.message}`);
  }
};

// Verify Stripe payment
export const verifyStripePayment = async (sessionId) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session;
  } catch (error) {
    throw new Error(`Stripe verification error: ${error.message}`);
  }
};
