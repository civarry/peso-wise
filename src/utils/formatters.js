import { format } from 'date-fns';

export const formatCurrency = (amount, currency = 'PHP', decimals = 2) => {
  const symbols = {
    PHP: '₱',
    TWD: 'NT$',
    USD: '$',
  };

  return `${symbols[currency] || ''}${parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

export const formatRate = (rate, decimals = 4) => {
  return parseFloat(rate).toFixed(decimals);
};

export const formatPercentage = (percentage, decimals = 2) => {
  const sign = percentage >= 0 ? '+' : '';
  return `${sign}${percentage.toFixed(decimals)}%`;
};

export const formatDate = (timestamp, formatString = 'MMM d, yyyy') => {
  return format(new Date(timestamp), formatString);
};

export const formatDateTime = (timestamp) => {
  return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
};

export const formatRelativeTime = (timestamp) => {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};
