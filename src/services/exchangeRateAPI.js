const EXCHANGERATE_API_KEY = import.meta.env.VITE_EXCHANGERATE_API_KEY;
const BASE_CURRENCY = 'TWD';
const CACHE_KEY = 'exchange_rates_cache';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

export const fetchExchangeRates = async () => {
  // Check cache first
  const cached = getCachedRates();
  if (cached) return cached;

  try {
    if (!EXCHANGERATE_API_KEY || EXCHANGERATE_API_KEY === 'your_exchangerate_api_key_here') {
      console.warn('Exchange Rate API key not configured. Using fallback rates.');
      return getDefaultRates();
    }

    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${EXCHANGERATE_API_KEY}/latest/${BASE_CURRENCY}`
    );

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    const rates = {
      twdToPhp: data.conversion_rates.PHP,
      twdToUsd: data.conversion_rates.USD,
      usdToPhp: data.conversion_rates.PHP / data.conversion_rates.USD,
      timestamp: data.time_last_update_unix * 1000,
    };

    // Cache the result
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      rates,
      expiry: Date.now() + CACHE_TTL,
    }));

    return rates;
  } catch (error) {
    console.error('Exchange rate fetch error:', error);
    // Fallback to cached data even if expired
    return getCachedRates(true) || getDefaultRates();
  }
};

const getCachedRates = (ignoreExpiry = false) => {
  const cached = localStorage.getItem(CACHE_KEY);
  if (!cached) return null;

  try {
    const { rates, expiry } = JSON.parse(cached);
    if (!ignoreExpiry && Date.now() > expiry) return null;

    return rates;
  } catch {
    return null;
  }
};

const getDefaultRates = () => ({
  twdToPhp: 1.87,
  twdToUsd: 0.0315,
  usdToPhp: 58.9,
  timestamp: Date.now(),
});
