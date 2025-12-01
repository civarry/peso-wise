export const calculateDirectConversion = (amount, twdToPhpRate) => {
  return parseFloat(amount) * twdToPhpRate;
};

export const calculateViaUsdConversion = (amount, twdToUsdRate, usdToPhpRate) => {
  return parseFloat(amount) * twdToUsdRate * usdToPhpRate;
};

export const calculateSavings = (directAmount, viaUsdAmount) => {
  return Math.abs(directAmount - viaUsdAmount);
};

export const getBetterConversionMethod = (directAmount, viaUsdAmount) => {
  return directAmount > viaUsdAmount ? 'direct' : 'via_usd';
};

export const calculatePercentageChange = (current, previous) => {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
};

export const isAboveAverage = (currentRate, averageRate) => {
  return currentRate > averageRate;
};
