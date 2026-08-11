import React from 'react';

export default function ChefCard({ chef }) {
  const statusColor = {
    available: 'bg-green-100 text-green-800',
    busy: 'bg-yellow-100 text-yellow-800',
    offline: 'bg-gray-100 text-gray-600'
  }[chef.availabilityStatus] || 'bg-gray-100 text-gray-600';

  return (
    <div className="bg-white rounded-xl shadow p-5 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-gray-900">{chef.user?.name || 'Chef'}</h3>
          <p className="text-sm text-gray-500">{chef.experienceYears} yrs experience</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
          {chef.availabilityStatus}
        </span>
      </div>
      <p className="text-sm text-gray-600 line-clamp-2">{chef.bio || 'No bio provided yet.'}</p>
      <div className="flex flex-wrap gap-1">
        {(chef.specialties || []).slice(0, 4).map((s) => (
          <span key={s} className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full">{s}</span>
        ))}
      </div>
      <div className="flex justify-between items-center pt-2 border-t">
        <span className="font-semibold text-gray-900">₹{chef.hourlyRate}/hr</span>
        <span className="text-sm text-gray-500">★ {chef.rating?.toFixed(1) || 'New'}</span>
      </div>
    </div>
  );
}
