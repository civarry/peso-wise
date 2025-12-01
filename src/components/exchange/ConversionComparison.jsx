import React, { useState } from 'react';
import { Info, Save } from 'lucide-react';
import {
  calculateDirectConversion,
  calculateViaUsdConversion,
  calculateSavings,
  getBetterConversionMethod,
} from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function ConversionComparison({ amount, rates }) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  if (!rates.twdToPhp || !amount) return null;

  const directConversion = calculateDirectConversion(amount, rates.twdToPhp);
  const viaUsdConversion = calculateViaUsdConversion(
    amount,
    rates.twdToUsd,
    rates.usdToPhp
  );
  const savings = calculateSavings(directConversion, viaUsdConversion);
  const betterMethod = getBetterConversionMethod(directConversion, viaUsdConversion);

  const saveTransfer = async () => {
    if (!user) {
      toast.error('Please log in to save transfers');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('transfer_history').insert({
        user_id: user.id,
        amount_twd: amount,
        amount_php: betterMethod === 'direct' ? directConversion : viaUsdConversion,
        rate_used: rates.twdToPhp,
        conversion_method: betterMethod,
        savings_php: savings,
      });

      if (error) throw error;

      toast.success('Transfer saved successfully!');
    } catch (error) {
      console.error('Error saving transfer:', error);
      toast.error('Failed to save transfer. Make sure the database is set up.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="glass rounded-2xl p-4 card fade-in"
      style={{ animationDelay: '0.2s' }}
    >
      <h2 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
        <Info className="w-4 h-4" />
        Conversion Comparison
      </h2>

      <div className="space-y-3">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">Direct TWD → PHP</span>
            {betterMethod === 'direct' && (
              <span className="text-xs pill bg-blue-500/20 text-blue-300">
                Recommended
              </span>
            )}
          </div>
          <div className="text-2xl font-bold mono gradient-text">
            {formatCurrency(directConversion, 'PHP', 2)}
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">Via USD (TWD → USD → PHP)</span>
            {betterMethod === 'via_usd' && (
              <span className="text-xs pill bg-blue-500/20 text-blue-300">
                Recommended
              </span>
            )}
          </div>
          <div className="text-2xl font-bold mono">
            {formatCurrency(viaUsdConversion, 'PHP', 2)}
          </div>
        </div>

        <div
          className={`rounded-xl p-4 ${
            directConversion > viaUsdConversion
              ? 'bg-green-500/10 border border-green-500/20'
              : 'bg-red-500/10 border border-red-500/20'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold">
              {directConversion > viaUsdConversion ? 'You save:' : 'You lose:'}
            </span>
            <span
              className={`text-xl font-bold mono ${
                directConversion > viaUsdConversion ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {formatCurrency(savings, 'PHP', 2)}
            </span>
          </div>
        </div>

        {user && (
          <button
            onClick={saveTransfer}
            disabled={saving}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold py-3 px-4 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Transfer
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
