import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, CheckCircle } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function RateAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAlert, setNewAlert] = useState({
    targetRate: '',
    condition: 'above',
  });

  useEffect(() => {
    if (user) {
      loadAlerts();

      // Subscribe to realtime updates for alerts
      const subscription = supabase
        .channel('rate_alerts_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'rate_alerts',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            console.log('Alert updated:', payload);
            loadAlerts(); // Reload alerts when any change occurs
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const loadAlerts = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('rate_alerts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const addAlert = async () => {
    if (!user || !newAlert.targetRate) return;

    try {
      const { error } = await supabase.from('rate_alerts').insert({
        user_id: user.id,
        currency_pair: 'TWD_PHP',
        target_rate: parseFloat(newAlert.targetRate),
        condition: newAlert.condition,
      });

      if (error) throw error;

      toast.success('Rate alert created!');
      setNewAlert({ targetRate: '', condition: 'above' });
      setShowAddForm(false);
      loadAlerts();
    } catch (error) {
      console.error('Error creating alert:', error);
      toast.error('Failed to create alert. Make sure the database is set up.');
    }
  };

  const deleteAlert = async (id) => {
    try {
      const { error } = await supabase
        .from('rate_alerts')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Alert deleted');
      loadAlerts();
    } catch (error) {
      console.error('Error deleting alert:', error);
      toast.error('Failed to delete alert');
    }
  };

  const toggleAlert = async (id, isActive) => {
    try {
      const { error } = await supabase
        .from('rate_alerts')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;

      toast.success(isActive ? 'Alert paused' : 'Alert activated');
      loadAlerts();
    } catch (error) {
      console.error('Error toggling alert:', error);
      toast.error('Failed to update alert');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-yellow-400" />
          <h2 className="text-lg font-semibold">Rate Alerts</h2>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg hover:bg-yellow-400 transition-colors text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Alert
        </button>
      </div>

      {/* Add Alert Form */}
      {showAddForm && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <h3 className="font-semibold mb-3 text-sm">Create New Alert</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Target Rate (PHP per TWD)</label>
              <input
                type="number"
                step="0.0001"
                value={newAlert.targetRate}
                onChange={(e) => setNewAlert({ ...newAlert, targetRate: e.target.value })}
                placeholder="1.9000"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Notify me when rate goes</label>
              <select
                value={newAlert.condition}
                onChange={(e) => setNewAlert({ ...newAlert, condition: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
              >
                <option value="above">Above this rate</option>
                <option value="below">Below this rate</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={addAlert}
                disabled={!newAlert.targetRate}
                className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold disabled:opacity-50"
              >
                Create Alert
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alerts List */}
      {alerts.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No rate alerts yet. Create one to get notified!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white/5 border rounded-lg p-4 flex items-center justify-between ${
                alert.is_active ? 'border-white/10' : 'border-white/5 opacity-50'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">
                    {alert.condition === 'above' ? '📈' : '📉'} {alert.target_rate.toFixed(4)} PHP
                  </span>
                  {alert.is_triggered && (
                    <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-300 rounded">
                      Triggered
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400">
                  Notify when rate goes {alert.condition} {alert.target_rate.toFixed(4)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleAlert(alert.id, alert.is_active)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                    alert.is_active
                      ? 'bg-green-500/20 text-green-300'
                      : 'bg-gray-500/20 text-gray-400'
                  }`}
                >
                  {alert.is_active ? 'Active' : 'Paused'}
                </button>
                <button
                  onClick={() => deleteAlert(alert.id)}
                  className="p-2 hover:bg-red-500/20 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-xs">
        <p className="text-blue-300">
          💡 <strong>Note:</strong> Alerts are checked when the app is open. For continuous monitoring, keep the app running or check back periodically.
        </p>
      </div>
    </div>
  );
}
