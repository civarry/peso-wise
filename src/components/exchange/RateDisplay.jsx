import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatRate, formatCurrency } from '../../utils/formatters';
import { isAboveAverage } from '../../utils/calculations';

export default function RateDisplay({ rates, loading, historicalData }) {
  if (!rates.twdToPhp && !loading) return null;

  const rateStatus = historicalData.day30Avg
    ? isAboveAverage(rates.twdToPhp, historicalData.day30Avg)
      ? 'above'
      : 'below'
    : 'neutral';

  return (
    <div className="glass rounded-2xl p-4 card fade-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-300">Current Rate</h2>
        {rateStatus !== 'neutral' && (
          <span
            className={`pill ${
              rateStatus === 'above'
                ? 'bg-green-500/20 text-green-300'
                : 'bg-red-500/20 text-red-300'
            }`}
          >
            {rateStatus === 'above' ? (
              <>
                <TrendingUp className="w-3 h-3" /> Above Avg
              </>
            ) : (
              <>
                <TrendingDown className="w-3 h-3" /> Below Avg
              </>
            )}
          </span>
        )}
      </div>

      {loading ? (
        <div className="shimmer h-12 rounded-lg"></div>
      ) : (
        <div className="space-y-2">
          <div className="text-4xl font-bold mono gradient-text">
            {formatCurrency(rates.twdToPhp, 'PHP', 4)}
          </div>
          <div className="text-sm text-gray-400">per 1 TWD</div>
        </div>
      )}

      {historicalData.day30High && (
        <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-3 gap-4 text-xs">
          <div>
            <div className="text-gray-400 mb-1">30d High</div>
            <div className="font-semibold mono text-green-400">
              {formatCurrency(historicalData.day30High, 'PHP', 4)}
            </div>
          </div>
          <div>
            <div className="text-gray-400 mb-1">30d Avg</div>
            <div className="font-semibold mono">
              {formatCurrency(historicalData.day30Avg, 'PHP', 4)}
            </div>
          </div>
          <div>
            <div className="text-gray-400 mb-1">30d Low</div>
            <div className="font-semibold mono text-red-400">
              {formatCurrency(historicalData.day30Low, 'PHP', 4)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
