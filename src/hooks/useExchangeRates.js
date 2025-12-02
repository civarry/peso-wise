import { useState, useEffect, useCallback } from 'react';
import { fetchRealExchangeRates } from '../services/realExchangeRates';
import { REFRESH_INTERVAL } from '../utils/constants';

export const useExchangeRates = () => {
  const [rates, setRates] = useState({
    twdToPhp: null,
    twdToUsd: null,
    usdToPhp: null,
    timestamp: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historicalData, setHistoricalData] = useState({
    day7Avg: null,
    day30Avg: null,
    day30High: null,
    day30Low: null,
  });

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedRates = await fetchRealExchangeRates();
      setRates({
        twdToPhp: fetchedRates.twdToPhp,
        twdToUsd: fetchedRates.twdToUsd,
        usdToPhp: fetchedRates.usdToPhp,
        timestamp: new Date(fetchedRates.lastUpdated).getTime(),
      });

      // Simulate historical data (in production, fetch from API or database)
      setHistoricalData({
        day7Avg: fetchedRates.twdToPhp - 0.02,
        day30Avg: 1.8936,
        day30High: 1.9256,
        day30Low: 1.8677,
      });

      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
    const interval = setInterval(fetchRates, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchRates]);

  return {
    rates,
    loading,
    error,
    historicalData,
    refresh: fetchRates,
  };
};
