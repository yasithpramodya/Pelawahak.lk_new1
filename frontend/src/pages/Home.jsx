import React from 'react';
import Hero from '../components/Hero';
import { Link } from 'react-router-dom';
import { 
  Camera, 
  Utensils, 
  Building2, 
  Car, 
  Sparkles, 
  Heart,
  ArrowRight 
} from 'lucide-react';

const services = [
  {
    icon: Camera,
    title: 'Photography & Videography',
    description: 'Capture your special moments with professional photographers',
  },
  {
    icon: Utensils,
    title: 'Catering',
    description: 'Delicious food catering for all your wedding events',
  },
  {
    icon: Building2,
    title: 'Wedding Halls',
    description: 'Beautiful venues for your ceremony and reception',
  },
  {
    icon: Car,
    title: 'Wedding Cars',
    description: 'Premium vehicles for transportation',
  },
  {
    icon: Sparkles,
    title: 'Decorations',
    description: 'Stunning decorations and arrangements',
  },
  {
    icon: Heart,
    title: 'Makeup Artists',
    description: 'Professional makeup services for your big day',
  },
];

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <Hero />

      {/* Services Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-medium mb-4">Wedding Services Marketplace</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Find trusted vendors for every aspect of your wedding
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div key={index} className="card p-6 hover:scale-105 transition-transform">
                  <Icon className="text-yellow-600 mb-4" size={40} />
                  <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                  <p className="text-gray-600">{service.description}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Link to="/services" className="btn-primary inline-flex items-center space-x-2">
              <span>Browse All Services</span>
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Partner Matching Section */}
      <section className="py-16 md:py-24 bg-soft-pink">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="heading-medium mb-6">Find Your Life Partner</h2>
              <p className="text-gray-700 mb-4">
                Pelawahak helps you find your perfect match with our advanced partner matching system. 
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                  <span className="text-gray-700">Detailed profiles with photos and preferences</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                  <span className="text-gray-700">Smart matching based on your criteria</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                  <span className="text-gray-700">Mutual interest notifications</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                  <span className="text-gray-700">Secure and private</span>
                </li>
              </ul>
              <Link to="/find-partner" className="btn-primary inline-flex items-center space-x-2">
                <span>Start Searching</span>
                <Heart size={20} />
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-200 to-pink-200 rounded-2xl opacity-20 blur-3xl"></div>
              <div className="relative bg-white rounded-2xl shadow-wedding p-8 text-center">
                <Heart className="mx-auto mb-4 text-yellow-600 animate-pulse" size={64} />
                <p className="text-gray-500 text-lg">Find Your Perfect Match</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="heading-medium text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: 1, title: 'Sign Up', desc: 'Create your account' },
              { step: 2, title: 'Browse', desc: 'Search vendors or partners' },
              { step: 3, title: 'Connect', desc: 'Send interest or booking request' },
              { step: 4, title: 'Complete', desc: 'Plan your perfect event' },
            ].map((item, i) => (
              <div key={i} className="card p-6 text-center">
                <div className="w-12 h-12 bg-yellow-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
