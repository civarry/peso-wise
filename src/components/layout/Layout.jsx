import React from 'react';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <Header />
      <main className="max-w-md mx-auto px-4 py-4 space-y-3">
        {children}
      </main>
      <Footer />
    </div>
  );
}
