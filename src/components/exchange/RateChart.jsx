import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

// Generate mock historical data (in production, fetch from API)
const generateHistoricalData = (currentRate, days = 30) => {
  const data = [];
  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // Simulate realistic fluctuation
    const variation = (Math.random() - 0.5) * 0.04; // ±2% variation
    const rate = currentRate + variation;

    data.push({
      date: formatDate(date.getTime(), 'MMM d'),
      rate: parseFloat(rate.toFixed(4)),
      high: parseFloat((rate + Math.random() * 0.02).toFixed(4)),
      low: parseFloat((rate - Math.random() * 0.02).toFixed(4)),
    });
  }

  return data;
};

export default function RateChart({ currentRate, averageRate }) {
  const [period, setPeriod] = useState('30');

  const historicalData = useMemo(() => {
    if (!currentRate) return [];
    return generateHistoricalData(currentRate, parseInt(period));
  }, [currentRate, period]);

  if (!currentRate) return null;

  return (
    <div className="glass rounded-2xl p-4 card fade-in" style={{ animationDelay: '0.4s' }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Rate History
        </h2>
        <div className="flex gap-2">
          {['1', '5', '30', '60', '90'].map((days) => (
            <button
              key={days}
              onClick={() => setPeriod(days)}
              className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                period === days
                  ? 'bg-yellow-500 text-gray-900 font-semibold'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>

      <div className="w-full h-64 min-h-[256px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={historicalData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="date"
              stroke="rgba(255,255,255,0.5)"
              style={{ fontSize: '11px' }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="rgba(255,255,255,0.5)"
              style={{ fontSize: '11px' }}
              domain={['dataMin - 0.02', 'dataMax + 0.02']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#fff' }}
            />
            {averageRate && (
              <ReferenceLine
                y={averageRate}
                stroke="#fbbf24"
                strokeDasharray="5 5"
                label={{
                  value: 'Avg',
                  position: 'right',
                  fill: '#fbbf24',
                  fontSize: 11,
                }}
              />
            )}
            <Line
              type="monotone"
              dataKey="rate"
              stroke="#fbbf24"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 text-xs text-gray-400 text-center">
        Historical data shows {period}-day trend
      </div>
    </div>
  );
}
