import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { createBooking, fetchUserBookings, fetchChefBookings, updateBookingStatus, updateChefAvailability } from '../services/api.js';

const statusColor = {
  pending: 'bg-yellow-100 text-yellow-800',
  assigned: 'bg-blue-100 text-blue-800',
  'in-progress': 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-600'
};

function CustomerDashboard() {
  const [serviceType, setServiceType] = useState('immediate');
  const [address, setAddress] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    try {
      const res = await fetchUserBookings();
      setBookings(res.data.data);
    } catch (err) {
      setError('Could not load your bookings.');
    }
  };

  useEffect(() => { loadBookings(); }, []);

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await createBooking({
        serviceType,
        address,
        lat: 12.9716,
        lng: 77.5946,
        totalAmount: 999
      });
      setAddress('');
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    try {
      await updateBookingStatus(id, 'cancelled', 'Cancelled by customer');
      await loadBookings();
    } catch (err) {
      setError('Could not cancel this booking.');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleBooking} className="bg-white p-6 rounded-xl shadow space-y-4">
        <h2 className="text-xl font-semibold">Request a cook</h2>
        {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
        <div>
          <label className="block text-sm font-medium text-gray-700">Service type</label>
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 border p-2">
            <option value="immediate">Immediate (15–30 min target)</option>
            <option value="regular">Regular household cook</option>
            <option value="party">Party / event cooking</option>
            <option value="special-diet">Special-diet cooking</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Address</label>
          <input required value={address} onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your full address"
            className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-brand-500 text-white p-2 rounded-md font-semibold hover:bg-brand-600 transition disabled:opacity-60">
          {loading ? 'Finding nearby chef…' : 'Request a cook'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Your bookings</h2>
        {bookings.length === 0 ? (
          <p className="text-gray-500">No bookings yet.</p>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li key={b._id} className="p-4 border rounded-lg flex justify-between items-center">
                <div>
                  <p className="font-bold capitalize">{b.serviceType} cooking</p>
                  <p className="text-sm text-gray-600">{b.location.address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusColor[b.status]}`}>
                    {b.status}
                  </span>
                  {['pending', 'assigned'].includes(b.status) && (
                    <button onClick={() => cancelBooking(b._id)} className="text-sm text-red-600 hover:underline">
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ChefDashboard() {
  const [bookings, setBookings] = useState([]);
  const [availability, setAvailability] = useState('available');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await fetchChefBookings();
      setBookings(res.data.data);
    } catch (err) {
      setError('Set up your chef profile to start receiving bookings.');
    }
  };

  useEffect(() => { load(); }, []);

  const handleAvailability = async (status) => {
    setAvailability(status);
    try {
      await updateChefAvailability(status);
    } catch (err) {
      setError('Could not update availability.');
    }
  };

  const progress = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      await load();
    } catch (err) {
      setError('Could not update booking status.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow flex items-center justify-between">
        <h2 className="text-xl font-semibold">Availability</h2>
        <select value={availability} onChange={(e) => handleAvailability(e.target.value)}
          className="rounded-md border-gray-300 border p-2">
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Your assigned jobs</h2>
        {error && <p className="text-sm text-amber-700 bg-amber-50 p-2 rounded mb-3">{error}</p>}
        {bookings.length === 0 ? (
          <p className="text-gray-500">No jobs assigned yet.</p>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li key={b._id} className="p-4 border rounded-lg flex justify-between items-center">
                <div>
                  <p className="font-bold capitalize">{b.serviceType} cooking</p>
                  <p className="text-sm text-gray-600">{b.location.address}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusColor[b.status]}`}>{b.status}</span>
                  {b.status === 'assigned' && (
                    <button onClick={() => progress(b._id, 'in-progress')} className="text-sm text-brand-600 hover:underline">Start</button>
                  )}
                  {b.status === 'in-progress' && (
                    <button onClick={() => progress(b._id, 'completed')} className="text-sm text-green-600 hover:underline">Complete</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-73px)] bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Welcome, {user?.name}</h1>
        {user?.role === 'chef' ? <ChefDashboard /> : <CustomerDashboard />}
      </div>
    </div>
  );
}
