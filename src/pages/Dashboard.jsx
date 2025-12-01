import React, { useState } from 'react';
import RateDisplay from '../components/exchange/RateDisplay';
import AmountInput from '../components/exchange/AmountInput';
import RealRateComparison from '../components/exchange/RealRateComparison';
import FinancialAdvisor from '../components/advisor/FinancialAdvisor';
import RateChart from '../components/exchange/RateChart';
import { useRates } from '../context/RatesContext';

export default function Dashboard() {
  const [amount, setAmount] = useState('10000');
  const { rates, loading, historicalData } = useRates();

  return (
    <>
      <RateDisplay
        rates={rates}
        loading={loading}
        historicalData={historicalData}
      />
      <AmountInput amount={amount} onChange={setAmount} />
      <RealRateComparison amount={parseFloat(amount) || 0} />
      <RateChart
        currentRate={rates.twdToPhp}
        averageRate={historicalData.day30Avg}
      />
      <FinancialAdvisor
        amount={amount}
        rates={rates}
        historicalData={historicalData}
      />
    </>
  );
}
