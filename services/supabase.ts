import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// TODO: Replace with your actual Supabase URL and Anon Key
const SUPABASE_URL = 'https://qzbyvxscnaeewslsliph.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6Ynl2eHNjbmFlZXdzbHNsaXBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA4MzE4MTUsImV4cCI6MjA4NjQwNzgxNX0.CS9S9CUoiLix266ZvLj0UQ0uicutyYaBq1CMfnIncdQ';

import { Platform } from 'react-native';

// Simplest possible storage adapter to avoid ANY hangs
const memoryStorage: Record<string, string> = {};

const ExpoSecureStoreAdapter = {
    getItem: async (key: string) => {
        try {
            if (Platform.OS === 'web') return localStorage.getItem(key);
            const value = await SecureStore.getItemAsync(key);
            return value;
        } catch (e) {
            console.error('[Storage] Get Error:', e);
            return memoryStorage[key] || null;
        }
    },
    setItem: async (key: string, value: string) => {
        try {
            if (Platform.OS === 'web') {
                localStorage.setItem(key, value);
                return;
            }
            await SecureStore.setItemAsync(key, value);
            console.log(`[Storage] Set ${key} success`);
        } catch (e) {
            console.error('[Storage] Set Error:', e);
            memoryStorage[key] = value;
        }
    },
    removeItem: async (key: string) => {
        try {
            if (Platform.OS === 'web') {
                localStorage.removeItem(key);
                return;
            }
            await SecureStore.deleteItemAsync(key);
            console.log(`[Storage] Remove ${key} success`);
        } catch (e) {
            console.error('[Storage] Remove Error:', e);
            delete memoryStorage[key];
        }
    },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: ExpoSecureStoreAdapter as any,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
    realtime: {
        timeout: 60000, // Increase to 60s for slow tunnel connections
    }
});
