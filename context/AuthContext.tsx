import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../services/supabase';
import { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

WebBrowser.maybeCompleteAuthSession();

type AuthContextType = {
    session: Session | null;
    user: User | null;
    loading: boolean;
    signOut: () => Promise<void>;
    signInWithGoogle: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    signOut: async () => { },
    signInWithGoogle: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Safety timeout - never stay on splash for more than 5 seconds
        const timer = setTimeout(() => {
            setLoading(false);
        }, 5000);

        const initAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                console.log('[Auth] getSession result:', session ? 'Session exists' : 'No session');

                if (session) {
                    setSession(session);
                    setUser(session.user);
                } else {
                    setSession(null);
                    setUser(null);
                }
            } catch (error) {
                console.error('[Auth] Initial Auth Error:', error);
                setSession(null);
                setUser(null);
            } finally {
                setLoading(false);
                clearTimeout(timer);
            }
        };

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            console.log(`[Auth] State Change: ${event}`, session ? 'User logged in' : 'User logged out');
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        initAuth();

        return () => {
            clearTimeout(timer);
            subscription?.unsubscribe();
        };
    }, []);

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    const extractParamsFromUrl = (url: string) => {
        const params: { [key: string]: string } = {};
        try {
            // Check for hash first (Supabase default for implicit flow)
            const hashIndex = url.indexOf('#');
            if (hashIndex !== -1) {
                const hash = url.substring(hashIndex + 1);
                hash.split('&').forEach(pair => {
                    const [key, value] = pair.split('=');
                    if (key && value) params[key] = decodeURIComponent(value);
                });
            }

            // Check for query params (PKCE flow or errors)
            const queryIndex = url.indexOf('?');
            if (queryIndex !== -1) {
                const query = url.substring(queryIndex + 1).split('#')[0]; // Stop at hash if present
                query.split('&').forEach(pair => {
                    const [key, value] = pair.split('=');
                    if (key && value) params[key] = decodeURIComponent(value);
                });
            }
        } catch (e) {
            console.error('Error parsing URL params:', e);
        }
        return params;
    };

    const signInWithGoogle = async () => {
        setLoading(true);
        console.log('[Auth] Starting Google OAuth Flow...');
        try {
            const redirectUrl = Linking.createURL('auth/callback');
            console.log('[Auth] Redirect URL:', redirectUrl);

            // CRITICAL: Check for Local IP (172.x or 192.x)
            if (redirectUrl.includes('172.') || redirectUrl.includes('192.168.') || redirectUrl.includes('10.')) {
                Alert.alert(
                    '❌ Connection Error',
                    'You are using a LOCAL IP for login. Google cannot "see" your computer.\n\nPLEASE STOP EXPO AND RUN:\n\nnpx expo start --tunnel',
                    [{ text: 'OK' }]
                );
                setLoading(false);
                return;
            }
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                    skipBrowserRedirect: true,
                }
            });

            if (error) {
                console.error('[Auth] OAuth Start Error:', error.message);
                throw error;
            }
            if (!data?.url) throw new Error('No auth URL returned from Supabase');

            console.log('[Auth] Opening Browser for OAuth...');
            const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
            console.log('[Auth] Browser Result:', result.type);

            if (result.type === 'success') {
                const { url } = result;
                console.log('[Auth] Callback URL received');
                const params = extractParamsFromUrl(url);

                if (params.error) {
                    console.error('[Auth] Callback Error params:', params.error_description || params.error);
                    throw new Error(params.error_description || params.error);
                }

                if (params.access_token && params.refresh_token) {
                    console.log('[Auth] Tokens found, setting session manually...');
                    const { error: sessionError } = await supabase.auth.setSession({
                        access_token: params.access_token,
                        refresh_token: params.refresh_token,
                    });
                    if (sessionError) throw sessionError;
                    console.log('[Auth] Manual session set success');
                } else if (params.code) {
                    console.log('[Auth] Code found, exchanging for session...');
                    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(params.code);
                    if (exchangeError) throw exchangeError;
                    console.log('[Auth] Exchange success');
                } else {
                    console.warn('[Auth] No tokens or code in callback URL');
                }
            } else {
                console.log('[Auth] Browser session was:', result.type);
            }
        } catch (error: any) {
            console.error('[Auth] Google Flow Crash:', error.message);
            Alert.alert('Google Login Failed', error.message || 'An unknown error occurred during Google Sign-In.');
        } finally {
            console.log('[Auth] Google flow finished');
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ session, user, loading, signOut, signInWithGoogle }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
