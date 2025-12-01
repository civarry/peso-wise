import React, { createContext, useContext } from 'react';
import { useExchangeRates } from '../hooks/useExchangeRates';

const RatesContext = createContext({});

export const useRates = () => {
  const context = useContext(RatesContext);
  if (!context) {
    throw new Error('useRates must be used within RatesProvider');
  }
  return context;
};

export function RatesProvider({ children }) {
  const ratesData = useExchangeRates();

  return (
    <RatesContext.Provider value={ratesData}>{children}</RatesContext.Provider>
  );
}
