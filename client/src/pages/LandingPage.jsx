import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-[calc(100vh-73px)] bg-gray-50 flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
        <span className="bg-brand-100 text-brand-700 text-sm font-medium px-3 py-1 rounded-full mb-4">
          ⚡ On-demand home cooking
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 max-w-2xl mb-6">
          Book a professional cook, straight to your kitchen
        </h1>
        <p className="text-lg text-gray-600 max-w-xl mb-8">
          ChefEzy matches you with nearby available chefs in real time — for a one-off meal,
          a party, or a regular household cook.
        </p>
        <div className="flex gap-4">
          <Link to="/chefs" className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition shadow-lg">
            Find a Chef
          </Link>
          <Link to="/register" className="bg-white text-gray-900 px-8 py-3 rounded-xl font-bold border hover:bg-gray-50 transition">
            Sign Up
          </Link>
        </div>
      </main>

      <section className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-6 px-6 pb-16 w-full">
        {[
          { title: 'Location-based matching', desc: 'We prioritize nearby available chefs instead of a long list to search through.' },
          { title: 'Real-time availability', desc: 'See who is available now, busy, or offline — no dead-end bookings.' },
          { title: 'Cooking at your home', desc: 'Not delivery — a chef comes to your kitchen and cooks fresh, on demand.' }
        ].map((f) => (
          <div key={f.title} className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
            <p className="text-sm text-gray-600">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
