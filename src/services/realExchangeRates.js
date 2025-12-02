/**
 * Real Exchange Rate Service
 * Uses multiple real APIs to get accurate, live exchange rates
 */

const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
let cachedRates = null;
let lastFetch = null;

/**
 * Fetch real exchange rates from multiple sources for accuracy
 */
export async function fetchRealExchangeRates() {
  // Check cache
  if (cachedRates && lastFetch && Date.now() - lastFetch < CACHE_DURATION) {
    return cachedRates;
  }

  try {
    // Fetch from multiple sources and average them for accuracy
    const rates = await Promise.all([
      fetchFromExchangeRateAPI(),
      fetchFromExchangeRateHost(),
    ]);

    // Filter out null responses (failed API calls)
    const validRates = rates.filter(r => r !== null);

    if (validRates.length === 0) {
      throw new Error('All exchange rate sources failed');
    }

    // Average the rates for better accuracy
    const twdToPhp = validRates.reduce((sum, r) => sum + r.twdToPhp, 0) / validRates.length;
    const twdToUsd = validRates.reduce((sum, r) => sum + r.twdToUsd, 0) / validRates.length;
    const usdToPhp = validRates.reduce((sum, r) => sum + r.usdToPhp, 0) / validRates.length;

    const result = {
      twdToPhp,
      twdToUsd,
      usdToPhp,
      lastUpdated: new Date().toISOString(),
      sources: validRates.map(r => r.source),
    };

    cachedRates = result;
    lastFetch = Date.now();

    return result;
  } catch (error) {
    console.error('Error fetching real exchange rates:', error);

    // Return cached data if available, even if expired
    if (cachedRates) {
      return { ...cachedRates, stale: true };
    }

    throw error;
  }
}

/**
 * ExchangeRate-API.com (v6 with API key for better accuracy, fallback to v4 free)
 */
async function fetchFromExchangeRateAPI() {
  const API_KEY = import.meta.env.VITE_EXCHANGERATE_API_KEY;

  try {
    // Use v6 API if key is available (more accurate, up-to-date)
    if (API_KEY && API_KEY !== 'your_exchangerate_api_key_here') {
      const response = await fetch(`https://v6.exchangerate-api.com/v6/${API_KEY}/latest/TWD`);
      const data = await response.json();

      if (data.result === 'success') {
        return {
          twdToPhp: data.conversion_rates.PHP,
          twdToUsd: data.conversion_rates.USD,
          usdToPhp: data.conversion_rates.PHP / data.conversion_rates.USD,
          source: 'ExchangeRate-API v6',
        };
      }
    }

    // Fallback to free v4 API
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/TWD');
    const data = await response.json();

    return {
      twdToPhp: data.rates.PHP,
      twdToUsd: data.rates.USD,
      usdToPhp: data.rates.PHP / data.rates.USD,
      source: 'ExchangeRate-API v4',
    };
  } catch (error) {
    console.error('ExchangeRate-API error:', error);
    throw error;
  }
}

/**
 * Exchangerate.host (Free, reliable backup)
 */
async function fetchFromExchangeRateHost() {
  try {
    const response = await fetch('https://api.exchangerate.host/latest?base=TWD&symbols=PHP,USD');
    const data = await response.json();

    if (!data.success) {
      throw new Error('API returned error');
    }

    return {
      twdToPhp: data.rates.PHP,
      twdToUsd: data.rates.USD,
      usdToPhp: data.rates.PHP / data.rates.USD,
      source: 'Exchangerate.host',
    };
  } catch (error) {
    console.error('Exchangerate.host error:', error);
    // Don't throw - we want to continue with other sources
    return null;
  }
}

/**
 * Calculate conversion with real rates
 */
export function calculateRealConversion(amount, rates) {
  return {
    // Direct conversion TWD to PHP
    directAmount: amount * rates.twdToPhp,

    // Via USD conversion
    viaUsdAmount: (amount * rates.twdToUsd) * rates.usdToPhp,

    // Difference (should be minimal with real rates)
    difference: Math.abs(
      (amount * rates.twdToPhp) - ((amount * rates.twdToUsd) * rates.usdToPhp)
    ),
  };
}

/**
 * Get provider information with DISCLAIMERS
 * Note: These are reference fees only - actual fees vary
 */
export function getProviderInfo() {
  return [
    {
      name: 'Wise (TransferWise)',
      website: 'https://wise.com',
      typicalFee: '0.5-1.0%',
      speed: '1-2 business days',
      note: 'Known for transparent pricing. Check wise.com for exact rates.',
      recommended: true,
      verifyUrl: 'https://wise.com/us/pricing/send-money',
    },
    {
      name: 'Remitly',
      website: 'https://remitly.com',
      typicalFee: '0-3.0%',
      speed: 'Hours to 3 days',
      note: 'Rates vary by delivery speed. Express costs more.',
      verifyUrl: 'https://www.remitly.com/us/en/philippines',
    },
    {
      name: 'Western Union',
      website: 'https://westernunion.com',
      typicalFee: '2-5%',
      speed: 'Minutes to days',
      note: 'Fees depend on payment and delivery method.',
      verifyUrl: 'https://www.westernunion.com/us/en/send-money.html',
    },
    {
      name: 'MoneyGram',
      website: 'https://moneygram.com',
      typicalFee: '2-4%',
      speed: '10 minutes to days',
      note: 'Fees vary by location and delivery method.',
      verifyUrl: 'https://www.moneygram.com',
    },
    {
      name: 'PayPal',
      website: 'https://paypal.com',
      typicalFee: '3-5%',
      speed: 'Instant to 1-3 days',
      note: 'Convenient but higher fees. Check their currency conversion page.',
      verifyUrl: 'https://www.paypal.com/us/webapps/mpp/paypal-fees',
    },
    {
      name: 'Bank Wire Transfer',
      website: 'Your bank',
      typicalFee: '2-10%',
      speed: '2-5 business days',
      note: 'Fees and rates vary significantly by bank. Contact your bank directly.',
      verifyUrl: null,
    },
  ];
}

/**
 * Calculate estimated amounts with provider info
 * Returns market rate amount + provider reference info
 */
export function calculateWithProviderContext(amount, rates) {
  const marketAmount = amount * rates.twdToPhp;
  const providers = getProviderInfo();

  return providers.map(provider => {
    // Parse typical fee range
    const feeMatch = provider.typicalFee.match(/(\d+\.?\d*)-?(\d+\.?\d*)?/);
    const minFee = parseFloat(feeMatch[1]) / 100;
    const maxFee = feeMatch[2] ? parseFloat(feeMatch[2]) / 100 : minFee;
    const avgFee = (minFee + maxFee) / 2;

    return {
      ...provider,
      marketAmount,
      estimatedAmount: marketAmount * (1 - avgFee),
      estimatedFee: marketAmount * avgFee,
      feeRange: provider.typicalFee,
      disclaimer: `⚠️ Estimated. Actual rates may vary. Check ${provider.name} directly.`,
    };
  });
}
