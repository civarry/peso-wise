import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { useRates } from '../context/RatesContext';
import toast from 'react-hot-toast';

export const useAlertMonitor = () => {
  const { user } = useAuth();
  const { rates } = useRates();
  const checkedAlertsRef = useRef(new Set());

  useEffect(() => {
    if (!user || !rates.twdToPhp) return;

    const checkAlerts = async () => {
      try {
        // Fetch active alerts that haven't been triggered yet
        const { data: alerts, error } = await supabase
          .from('rate_alerts')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .eq('is_triggered', false);

        if (error) throw error;
        if (!alerts || alerts.length === 0) return;

        const currentRate = rates.twdToPhp;

        // Check each alert
        for (const alert of alerts) {
          // Skip if we've already checked this alert in this session
          const alertKey = `${alert.id}-${alert.target_rate}`;
          if (checkedAlertsRef.current.has(alertKey)) continue;

          let shouldTrigger = false;

          if (alert.condition === 'above' && currentRate >= alert.target_rate) {
            shouldTrigger = true;
          } else if (alert.condition === 'below' && currentRate <= alert.target_rate) {
            shouldTrigger = true;
          }

          if (shouldTrigger) {
            // Mark alert as triggered in database
            const { error: updateError } = await supabase
              .from('rate_alerts')
              .update({
                is_triggered: true,
                triggered_at: new Date().toISOString()
              })
              .eq('id', alert.id);

            if (updateError) {
              console.error('Error updating alert:', updateError);
              continue;
            }

            // Mark as checked in this session
            checkedAlertsRef.current.add(alertKey);

            // Show toast notification
            const conditionText = alert.condition === 'above' ? 'above' : 'below';
            const emoji = alert.condition === 'above' ? '📈' : '📉';

            toast.success(
              `${emoji} Rate Alert Triggered!\nCurrent rate ${currentRate.toFixed(4)} PHP is ${conditionText} your target of ${alert.target_rate.toFixed(4)} PHP`,
              {
                duration: 8000,
                icon: '🔔',
                style: {
                  background: '#10b981',
                  color: 'white',
                  fontWeight: 'bold',
                },
              }
            );
          }
        }
      } catch (error) {
        console.error('Error checking alerts:', error);
      }
    };

    checkAlerts();
  }, [user, rates.twdToPhp]);

  // Clear checked alerts when user changes
  useEffect(() => {
    checkedAlertsRef.current.clear();
  }, [user]);
};
