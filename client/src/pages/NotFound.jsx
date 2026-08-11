import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-73px)] flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
      <Link to="/" className="text-brand-600 font-medium hover:underline">Go back home</Link>
    </div>
  );
}
