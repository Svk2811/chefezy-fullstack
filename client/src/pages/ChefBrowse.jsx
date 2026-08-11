import React, { useEffect, useState } from 'react';
import ChefCard from '../components/ChefCard.jsx';
import { fetchNearbyChefs } from '../services/api.js';

export default function ChefBrowse() {
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async (coords) => {
      try {
        const params = coords ? { lng: coords.lng, lat: coords.lat, maxDistanceKm: 15 } : {};
        const res = await fetchNearbyChefs(params);
        setChefs(res.data.data);
      } catch (err) {
        setError('Could not load chefs right now. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => load({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => load(null),
        { timeout: 4000 }
      );
    } else {
      load(null);
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Available chefs near you</h1>
      {loading && <p className="text-gray-500">Finding nearby chefs…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && chefs.length === 0 && (
        <p className="text-gray-500">No available chefs found right now. Please check back soon.</p>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {chefs.map((chef) => (
          <ChefCard key={chef._id} chef={chef} />
        ))}
      </div>
    </div>
  );
}
