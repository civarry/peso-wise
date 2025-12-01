import React from 'react';

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000];

export default function AmountInput({ amount, onChange }) {
  return (
    <div
      className="glass rounded-2xl p-4 card fade-in"
      style={{ animationDelay: '0.1s' }}
    >
      <label className="block text-sm font-semibold text-gray-300 mb-3">
        Transfer Amount (TWD)
      </label>
      <input
        type="number"
        value={amount}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-2xl font-bold mono focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
        placeholder="10000"
        min="0"
      />
      <div className="mt-2 text-xs text-gray-400">
        Common amounts:
        {QUICK_AMOUNTS.map((amt) => (
          <button
            key={amt}
            onClick={() => onChange(amt.toString())}
            className="ml-2 px-2 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
          >
            {amt.toLocaleString()}
          </button>
        ))}
      </div>
    </div>
  );
}
