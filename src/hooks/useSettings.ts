import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserSettings } from '../types';

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>({
    id: '',
    user_id: '',
    theme: 'dark-1',
    currency: 'USD',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettings(data);
        applyTheme(data.theme);
      } else {
        // Create default settings
        const defaultSettings = { theme: 'dark-1', currency: 'USD' };
        const { data: newData, error: insertError } = await supabase
          .from('user_settings')
          .insert([{ user_id: user.id, ...defaultSettings }])
          .select()
          .single();
        
        if (insertError) throw insertError;
        if (newData) {
          setSettings(newData);
          applyTheme(newData.theme);
        }
      }
    } catch (e: any) {
      console.error('Error fetching settings:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    try {
      const updated = { ...settings, ...newSettings } as UserSettings;
      setSettings(updated);
      
      if (newSettings.theme) {
        applyTheme(newSettings.theme);
      }

      if (settings.id) {
        const { error } = await supabase
          .from('user_settings')
          .update(newSettings)
          .eq('id', settings.id);

        if (error) throw error;
      }
    } catch (e: any) {
      console.error('Error updating settings:', e.message);
    }
  };

  const applyTheme = (theme: string) => {
    document.documentElement.setAttribute('data-theme', theme);
  };

  return { settings, loading, updateSettings };
}
