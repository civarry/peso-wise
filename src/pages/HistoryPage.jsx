import React, { useState, useEffect } from 'react';
import { History, TrendingUp, Calendar, ArrowRight, Trash2 } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (user) {
      loadTransfers();
    }
  }, [user]);

  const loadTransfers = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('transfer_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTransfers(data || []);
    } catch (error) {
      console.error('Error loading transfers:', error);
      toast.error('Failed to load transfer history');
    } finally {
      setLoading(false);
    }
  };

  const deleteTransfer = async (id) => {
    setDeleting(id);
    try {
      const { error } = await supabase
        .from('transfer_history')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Transfer deleted');
      loadTransfers();
    } catch (error) {
      console.error('Error deleting transfer:', error);
      toast.error('Failed to delete transfer');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTotalSavings = () => {
    return transfers.reduce((total, transfer) => {
      return total + (parseFloat(transfer.savings_php) || 0);
    }, 0);
  };

  const getTotalTransferred = () => {
    return transfers.reduce((total, transfer) => {
      return total + (parseFloat(transfer.amount_php) || 0);
    }, 0);
  };

  if (!user) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="text-center py-12">
          <History className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-gray-300">Login Required</h3>
          <p className="text-gray-400 text-sm">
            Please log in to view your transfer history.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <History className="w-6 h-6 text-yellow-400" />
          <h1 className="text-2xl font-bold">Transfer History</h1>
        </div>
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading transfers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <History className="w-6 h-6 text-yellow-400" />
          <h1 className="text-2xl font-bold">Transfer History</h1>
        </div>

        {transfers.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-gray-300">No Transfer History Yet</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
              Start saving transfers from the dashboard to track historical rates, compare savings, and analyze your transfer patterns over time.
            </p>
            <a
              href="/"
              className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              Make a Transfer
            </a>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <p className="text-sm text-gray-400 mb-1">Total Transfers</p>
                <p className="text-2xl font-bold">{transfers.length}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 min-w-0">
                <p className="text-sm text-gray-400 mb-1">Total Transferred</p>
                <p className="text-xl md:text-2xl font-bold gradient-text break-words">
                  {formatCurrency(getTotalTransferred(), 'PHP', 2)}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-green-500/20 bg-green-500/5 min-w-0">
                <p className="text-sm text-gray-400 mb-1">Total Savings</p>
                <p className="text-xl md:text-2xl font-bold text-green-400 break-words">
                  {formatCurrency(getTotalSavings(), 'PHP', 2)}
                </p>
              </div>
            </div>

            {/* Transfer List */}
            <div className="space-y-3">
              {transfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="bg-white/5 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-all"
                >
                  {/* Header with date and method badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">
                        {formatDate(transfer.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs pill ${
                        transfer.conversion_method === 'direct'
                          ? 'bg-blue-500/20 text-blue-300'
                          : transfer.conversion_method === 'via_usd'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-gray-500/20 text-gray-300'
                      }`}>
                        {transfer.conversion_method || 'Unknown'}
                      </span>
                      <button
                        onClick={() => deleteTransfer(transfer.id)}
                        disabled={deleting === transfer.id}
                        className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete transfer"
                      >
                        {deleting === transfer.id ? (
                          <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Trash2 className="w-4 h-4 text-red-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Amount section */}
                  <div className="flex items-baseline justify-between mb-3">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Converted</p>
                      <div className="flex items-center gap-2">
                        <p className="font-bold mono text-lg text-gray-300">
                          {formatCurrency(transfer.amount_twd, 'TWD', 0)}
                        </p>
                        <ArrowRight className="w-4 h-4 text-gray-500" />
                        <p className="font-bold mono text-2xl gradient-text">
                          {formatCurrency(transfer.amount_php, 'PHP', 2)}
                        </p>
                      </div>
                    </div>
                    {transfer.savings_php > 0 && (
                      <div className="text-right">
                        <p className="text-xs text-gray-400 mb-1">Saved</p>
                        <p className="text-lg text-green-400 font-semibold">
                          +{formatCurrency(transfer.savings_php, 'PHP', 2)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Details section */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-500">Rate:</span>
                      <span className="ml-1 text-gray-300 font-mono">
                        {transfer.rate_used?.toFixed(4)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Savings:</span>
                      <span className="ml-1 text-green-400 font-medium">
                        {transfer.savings_php > 0
                          ? `+${formatCurrency(transfer.savings_php, 'PHP', 2)}`
                          : formatCurrency(0, 'PHP', 2)
                        }
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
