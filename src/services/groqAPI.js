export const sendChatMessage = async (messages, apiKey, options = {}) => {
  if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY_HERE') {
    throw new Error('Groq API key required. Please add your API key in Settings.');
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: options.model || 'llama-3.3-70b-versatile',
        messages: messages,
        max_tokens: options.maxTokens || 500,
        temperature: options.temperature || 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Groq API error');
    }

    return await response.json();
  } catch (error) {
    console.error('Groq API error:', error);
    throw error;
  }
};

export const buildFinancialAdvisorPrompt = (rates, amount, historicalData, providers = null) => {
  const directConversion = (parseFloat(amount) * rates.twdToPhp).toFixed(2);
  const viaUsdConversion = (parseFloat(amount) * rates.twdToUsd * rates.usdToPhp).toFixed(2);

  const percentFromAvg = historicalData.day30Avg
    ? (((rates.twdToPhp - historicalData.day30Avg) / historicalData.day30Avg) * 100).toFixed(2)
    : 0;

  // Build provider comparison section if data is available
  let providerSection = '';
  if (providers && providers.length > 0) {
    const providerList = providers
      .slice(0, 3)  // Top 3 providers
      .map(p => `  • ${p.name}: ₱${p.estimatedAmount.toFixed(2)} (Fee: ${p.feeRange}, Speed: ${p.speed})`)
      .join('\n');

    const bestProvider = providers[0];
    const worstProvider = providers[providers.length - 1];
    const savingsVsWorst = (worstProvider.estimatedAmount - bestProvider.estimatedAmount).toFixed(2);

    providerSection = `
PROVIDER COMPARISON (Top 3 for ${amount} TWD):
${providerList}

Best vs Worst: Save ₱${savingsVsWorst} by choosing ${bestProvider.name} over ${worstProvider.name}`;
  }

  // Build sources section
  const sourcesSection = rates.sources && rates.sources.length > 0
    ? `\nData sources: ${rates.sources.join(', ')}`
    : '';

  // Build rate trend analysis
  const trendAnalysis = historicalData.day30Avg
    ? `The current rate is ${Math.abs(percentFromAvg)}% ${percentFromAvg >= 0 ? 'higher' : 'lower'} than the 30-day average.`
    : '';

  return `You are a financial advisor specializing in Taiwan Dollar (TWD) to Philippine Peso (PHP) money transfers.

CURRENT MARKET DATA:
- Live TWD to PHP rate: ${rates.twdToPhp.toFixed(4)}${sourcesSection}
- 30-day average: ${historicalData.day30Avg?.toFixed(4) || 'N/A'}
- ${trendAnalysis}
- Last updated: ${new Date(rates.lastUpdated).toLocaleString()}

TRANSFER AMOUNT: ${amount} TWD
- Market rate value: ₱${directConversion}
- Via USD route: ₱${viaUsdConversion}${providerSection}

Please provide personalized financial advice (max 150 words) on:
1. Should they transfer now or wait? (Based on rate trends and market position)
2. Which provider offers the best value? (Consider fees, speed, and reliability)
3. What rate should they watch for to maximize savings?
4. Any timing considerations or market insights?`;
};
