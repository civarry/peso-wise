export const CURRENCIES = {
  TWD: 'Taiwan Dollar',
  PHP: 'Philippine Peso',
  USD: 'US Dollar',
};

export const RECOMMENDED_SERVICES = [
  {
    name: 'PhilMoney',
    rate: 'Best rates',
    fee: 'Low fees',
    icon: 'DollarSign',
  },
  {
    name: 'Skrill',
    rate: 'Competitive',
    fee: 'Medium fees',
    icon: 'CreditCard',
  },
  {
    name: 'TransferWise',
    rate: 'Good rates',
    fee: 'Transparent',
    icon: 'Send',
  },
];

export const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
export const RATE_CACHE_TTL = 15 * 60 * 1000; // 15 minutes

export const CHART_COLORS = {
  primary: '#fbbf24', // yellow-400
  secondary: '#fb923c', // orange-400
  success: '#4ade80', // green-400
  danger: '#f87171', // red-400
};

export const CONVERSION_METHODS = {
  DIRECT: 'direct',
  VIA_USD: 'via_usd',
  AUTO: 'auto',
};
