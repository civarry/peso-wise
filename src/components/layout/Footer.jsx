import React from 'react';
import { useRates } from '../../context/RatesContext';
import { formatRelativeTime } from '../../utils/formatters';

export default function Footer() {
  const { rates } = useRates();

  return (
    <footer className="pb-4 pt-2 mt-6 text-center">
      <p className="text-xs text-gray-500">
        Rates update every 5 minutes
        {rates.timestamp && (
          <> • Last updated {formatRelativeTime(rates.timestamp)}</>
        )}
      </p>
      <p className="text-xs text-gray-600 mt-2">
        Built for optimizing TWD to PHP transfers
      </p>
    </footer>
  );
}
