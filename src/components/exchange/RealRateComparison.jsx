import React, { useState, useEffect } from 'react';
import { AlertCircle, ExternalLink, RefreshCw, DollarSign, Save } from 'lucide-react';
import {
  fetchRealExchangeRates,
  calculateRealConversion,
  calculateWithProviderContext,
} from '../../services/realExchangeRates';
import { formatCurrency } from '../../utils/formatters';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function RealRateComparison({ amount }) {
  const { user } = useAuth();
  const [rates, setRates] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (amount > 0) {
      loadRealRates();
    }
  }, [amount]);

  const loadRealRates = async () => {
    try {
      setLoading(true);
      const realRates = await fetchRealExchangeRates();
      const conversion = calculateRealConversion(amount, realRates);
      const providerData = calculateWithProviderContext(amount, realRates);

      setRates({ ...realRates, ...conversion });
      setProviders(providerData);
    } catch (error) {
      console.error('Error loading real rates:', error);
      toast.error('Failed to fetch live exchange rates');
    } finally {
      setLoading(false);
    }
  };

  const saveTransfer = async (providerName, estimatedAmount) => {
    if (!user) {
      toast.error('Please log in to save transfers');
      return;
    }

    setSaving(true);
    try {
      // Calculate savings: compare with average provider (excluding Bank Wire)
      // This gives a more realistic savings comparison
      const comparableProviders = providers.filter(p =>
        p.name !== 'Bank Wire Transfer'
      );

      const averageAmount = comparableProviders.reduce((sum, p) =>
        sum + p.estimatedAmount, 0
      ) / comparableProviders.length;

      const savings = estimatedAmount - averageAmount;

      const { error } = await supabase.from('transfer_history').insert({
        user_id: user.id,
        amount_twd: amount,
        amount_php: estimatedAmount,
        rate_used: rates.twdToPhp,
        conversion_method: providerName,
        savings_php: savings, // Can be positive or negative
      });

      if (error) throw error;

      if (savings > 0) {
        toast.success(`Transfer saved! You save ₱${savings.toFixed(2)} vs average`);
      } else if (savings < 0) {
        toast.success(`Transfer saved! (₱${Math.abs(savings).toFixed(2)} above average)`);
      } else {
        toast.success('Transfer reference saved!');
      }
    } catch (error) {
      console.error('Error saving transfer:', error);
      toast.error('Failed to save transfer');
    } finally {
      setSaving(false);
    }
  };

  if (!amount || amount === 0) {
    return null;
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl p-4 card">
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Fetching live exchange rates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 overflow-hidden">
      {/* IMPORTANT DISCLAIMER */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-yellow-400 mb-1">Important Notice</h4>
            <p className="text-sm text-yellow-200/90 leading-relaxed">
              Exchange rates shown are <strong>live market rates</strong> from real sources.
              Provider fees are <strong>estimates only</strong>. Always verify final rates
              and fees directly with your chosen provider before making a transfer.
            </p>
          </div>
        </div>
      </div>

      {/* Market Rate Card */}
      <div className="glass rounded-2xl p-4 card border-2 border-blue-500/30">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg mb-1">Live Market Rate</h3>
            <p className="text-sm text-gray-400 break-words">
              Based on real-time data from: {rates?.sources?.join(', ')}
            </p>
          </div>
          <button
            onClick={loadRealRates}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Refresh rates"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 mb-1">Mid-market Rate</p>
              <p className="text-2xl font-bold gradient-text break-words">
                {formatCurrency(rates?.marketAmount || (amount * rates?.twdToPhp), 'PHP', 2)}
              </p>
              <p className="text-xs text-gray-500 mt-1 break-words">
                1 TWD = {rates?.twdToPhp?.toFixed(4)} PHP
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 mb-1">Updated</p>
              <p className="text-sm text-gray-300 break-words">
                {new Date(rates?.lastUpdated).toLocaleTimeString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {rates?.stale && '⚠️ Using cached data'}
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400">
          This is the actual exchange rate without any fees or markup.
          Providers will charge fees on top of this rate.
        </p>
      </div>

      {/* Provider Comparison */}
      <div className="glass rounded-2xl p-4 card">
        <h3 className="font-semibold mb-4">Provider Estimates</h3>

        {/* Scrollable container with max height */}
        <div className="bg-white/5 rounded-xl border border-white/10 max-h-[500px] overflow-y-auto">
          {providers.map((provider, index) => (
            <div
              key={provider.name}
              className={`py-4 px-3 transition-colors hover:bg-white/5 ${
                index !== providers.length - 1 ? 'border-b border-white/10' : ''
              }`}
            >
              {/* Provider header with name and actions */}
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold">{provider.name}</h4>
                  {provider.recommended && (
                    <span className="text-xs pill bg-green-500/20 text-green-300 whitespace-nowrap">
                      Popular
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {provider.verifyUrl && (
                    <a
                      href={provider.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="Verify rates on their website"
                    >
                      <ExternalLink className="w-4 h-4 text-blue-400" />
                    </a>
                  )}
                  {user && (
                    <button
                      onClick={() => saveTransfer(provider.name, provider.estimatedAmount)}
                      disabled={saving}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                      title="Save transfer reference"
                    >
                      <Save className="w-4 h-4 text-gray-300" />
                    </button>
                  )}
                </div>
              </div>

              {/* Primary info in compact grid */}
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Amount</p>
                  <p className="text-lg font-bold text-gray-200">
                    {formatCurrency(provider.estimatedAmount, 'PHP', 2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Fee</p>
                  <p className="text-sm text-gray-400">{provider.feeRange}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Speed</p>
                  <p className="text-xs text-gray-400">{provider.speed}</p>
                </div>
              </div>

              {/* Secondary info - notes and disclaimer */}
              <div className="space-y-2">
                <p className="text-xs text-gray-400">{provider.note}</p>
                <div className="flex items-start gap-2 bg-yellow-500/5 rounded p-2">
                  <AlertCircle className="w-3 h-3 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-300/80">
                    {provider.disclaimer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom disclaimer */}
      <div className="text-center text-xs text-gray-500 px-4">
        <p>
          Rates update every 10 minutes. Always confirm final rates with your provider
          before completing a transfer. This tool is for reference only.
        </p>
      </div>
    </div>
  );
}
