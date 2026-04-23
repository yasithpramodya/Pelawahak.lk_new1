import React from 'react';
import { useParams } from 'react-router-dom';

export default function PartnerProfile() {
  const { id } = useParams();

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="heading-large mb-4">Partner Profile</h1>
        <div className="card p-8">
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    </div>
  );
}
