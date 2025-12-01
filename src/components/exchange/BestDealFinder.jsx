import React, { useState, useEffect } from 'react';
import { TrendingUp, Zap, Star, Clock, Shield, Save } from 'lucide-react';
import {
  fetchMultiSourceRates,
  findBestDeal,
  getAIRecommendation
} from '../../services/multiSourceRateAPI';
import { formatCurrency } from '../../utils/formatters';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function BestDealFinder({ amount }) {
  const { user } = useAuth();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommendation, setRecommendation] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (amount > 0) {
      loadProviders();
    }
  }, [amount]);

  const loadProviders = async () => {
    try {
      setLoading(true);
      const multiSourceRates = await fetchMultiSourceRates();
      const results = findBestDeal(multiSourceRates, amount);

      // Get AI recommendation
      const aiRec = getAIRecommendation(results, {
        prioritizeCost: true,
        prioritizeSpeed: false,
        preferOnline: true,
      });

      setProviders(results);
      setRecommendation(aiRec);
    } catch (error) {
      console.error('Error loading providers:', error);
      toast.error('Failed to fetch provider rates');
    } finally {
      setLoading(false);
    }
  };

  const saveTransfer = async (provider, result) => {
    if (!user) {
      toast.error('Please log in to save transfers');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('transfer_history').insert({
        user_id: user.id,
        amount_twd: amount,
        amount_php: result.finalAmount,
        rate_used: provider.liveRate,
        conversion_method: provider.name,
        savings_php: result.savings,
      });

      if (error) throw error;

      toast.success(`Transfer saved! Using ${provider.name}`);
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
          <p className="text-gray-400">Finding best deals across providers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* AI Recommendation Card */}
      {recommendation && (
        <div className="glass rounded-2xl p-4 card border-2 border-yellow-500/30">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg gradient-text mb-1">
                AI Recommended: {recommendation.recommended.provider.name}
              </h3>
              <p className="text-sm text-gray-400">
                Best overall value based on cost, speed, and trust score
              </p>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 mb-3">
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">You'll receive</p>
                <p className="text-2xl font-bold gradient-text">
                  {formatCurrency(recommendation.recommended.finalAmount, 'PHP', 2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total fee</p>
                <p className="text-xl font-semibold text-gray-300">
                  {formatCurrency(recommendation.recommended.fee, 'PHP', 2)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="text-gray-400">{recommendation.recommended.provider.speed}</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-gray-400">{recommendation.recommended.provider.rating}/5</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-gray-400">{recommendation.recommended.provider.trustScore}% trust</span>
              </div>
            </div>
          </div>

          {user && (
            <button
              onClick={() => saveTransfer(recommendation.recommended.provider, recommendation.recommended)}
              disabled={saving}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold py-3 px-4 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save This Transfer
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* All Providers Comparison */}
      <div className="glass rounded-2xl p-4 card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-yellow-400" />
          <h3 className="font-semibold">All Providers</h3>
        </div>

        <div className="space-y-3">
          {providers.map((result, index) => {
            const isRecommended = recommendation &&
              result.provider.name === recommendation.recommended.provider.name;

            return (
              <div
                key={result.provider.name}
                className={`bg-white/5 rounded-xl p-4 border transition-all ${
                  isRecommended
                    ? 'border-yellow-500/30'
                    : 'border-white/5 hover:border-white/10'
                }`}
              >
                {/* Header with provider name and badges */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="font-semibold">{result.provider.name}</span>
                  {index === 0 && (
                    <span className="text-xs pill bg-green-500/20 text-green-300">
                      Best Rate
                    </span>
                  )}
                  {isRecommended && (
                    <span className="text-xs pill bg-yellow-500/20 text-yellow-300">
                      AI Pick
                    </span>
                  )}
                  <span className={`text-xs pill ${
                    result.provider.type === 'online'
                      ? 'bg-blue-500/20 text-blue-300'
                      : result.provider.type === 'bank'
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'bg-gray-500/20 text-gray-300'
                  }`}>
                    {result.provider.type}
                  </span>
                </div>

                {/* Amount section */}
                <div className="flex items-baseline justify-between mb-3">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">You receive</p>
                    <p className="font-bold mono text-2xl gradient-text">
                      {formatCurrency(result.finalAmount, 'PHP', 2)}
                    </p>
                  </div>
                  {result.savings > 0 && (
                    <div className="text-right">
                      <p className="text-xs text-gray-400 mb-1">vs best</p>
                      <p className="text-sm text-red-400 font-semibold">
                        -{formatCurrency(result.savings, 'PHP', 2)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Details section */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-500">Fee:</span>
                    <span className="ml-1 text-gray-300 font-medium">
                      {formatCurrency(result.fee, 'PHP', 2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Rate:</span>
                    <span className="ml-1 text-gray-300 font-mono">
                      {result.provider.liveRate.toFixed(4)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Speed:</span>
                    <span className="ml-1 text-gray-300">
                      {result.provider.speed}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400" />
                    <span className="text-gray-300">{result.provider.rating}/5</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Refresh Button */}
      <button
        onClick={loadProviders}
        className="w-full glass py-3 px-4 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium"
      >
        Refresh Rates
      </button>
    </div>
  );
}
