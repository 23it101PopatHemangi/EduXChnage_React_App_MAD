import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Dimensions, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { GradientBackground } from '../../components/common/GradientBackground';
import { AppTextInput } from '../../components/common/AppTextInput';
import { AppButton } from '../../components/common/AppButton';
import { SocialAuthButton } from '../../components/auth/SocialAuthButton';
import { useAuth } from '../../context/AuthContext';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const { width, height } = Dimensions.get('window');

export const LoginScreen = () => {
    const { colors } = useTheme();
    const navigation = useNavigation<any>();
    const { signInWithGoogle } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const [loginStatus, setLoginStatus] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password');
            return;
        }

        setLoading(true);
        setLoginStatus('Connecting to Mumbai...');
        console.log('--- STARTING AGGRESSIVE LOGIN ---');

        const maxRetries = 3;
        let attempt = 0;
        let success = false;

        while (attempt < maxRetries && !success) {
            attempt++;
            console.log(`[Attempt ${attempt}] Sending request...`);
            setLoginStatus(`Attempt ${attempt} of ${maxRetries}...`);

            // Check if we can even "see" the server first
            try {
                const probe = await fetch(`${supabase.auth.admin.toString().split('/auth')[0]}/auth/v1/health`, { method: 'HEAD' });
                console.log(`[Attempt ${attempt}] Network Probe: Server is visible!`);
            } catch (pError) {
                console.warn(`[Attempt ${attempt}] Network Probe: Cannot see server. Phone internet is likely blocking it.`);
            }

            // 60-second timeout per attempt
            const timeout = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('TIMEOUT')), 60000)
            );

            try {
                const loginPromise = supabase.auth.signInWithPassword({ email, password });
                const result: any = await Promise.race([loginPromise, timeout]);

                if (result.error) {
                    console.error(`[Attempt ${attempt}] Login error:`, result.error.message);
                    setLoginStatus(`Error: ${result.error.message}`);
                    Alert.alert('Login Failed', result.error.message);
                    break; // Stop retrying for authentication errors
                } else {
                    console.log(`[Attempt ${attempt}] SUCCESS!`);
                    setLoginStatus('Success!');
                    success = true;
                }
            } catch (error: any) {
                if (error.message === 'TIMEOUT') {
                    console.error(`[Attempt ${attempt}] TIMED OUT after 60s`);
                    setLoginStatus('Still trying to connect...');
                } else {
                    console.error(`[Attempt ${attempt}] Crash:`, error);
                    setLoginStatus('Connection lost. Retrying...');
                }

                if (attempt === maxRetries) {
                    Alert.alert('Connection Error', 'Mumbai is not responding after 3 minutes. Please try again later or switch your internet.');
                }
            }
        }

        console.log('--- LOGIN FLOW FINISHED ---');
        setLoading(false);
        setLoginStatus('');
    };

    return (
        <GradientBackground>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                    <View style={styles.header}>
                        <Image
                            source={require('../../../assets/icon.png')}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.9)' }]}>Secure access to your resources</Text>
                    </View>

                    <View style={[styles.card, SHADOWS.large, { backgroundColor: colors.surface }]}>
                        {/* ... existing fields ... */}
                        <AppTextInput
                            placeholder="Email Address"
                            value={email}
                            onChangeText={setEmail}
                            icon="mail-outline"
                            keyboardType="email-address"
                        />
                        <AppTextInput
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            icon="lock-closed-outline"
                            secureTextEntry
                        />

                        <TouchableOpacity
                            style={styles.forgotPassword}
                            onPress={() => navigation.navigate('ForgotPassword')}
                        >
                            <Text style={[styles.forgotPasswordText, { color: colors.textSecondary }]}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <AppButton
                            title="Sign In"
                            onPress={handleLogin}
                            loading={loading}
                            style={styles.button}
                            fullWidth
                        />

                        {loginStatus ? (
                            <Text style={{
                                textAlign: 'center',
                                marginTop: 10,
                                color: colors.primary,
                                fontWeight: '600',
                                fontSize: 14
                            }}>
                                {loginStatus}
                            </Text>
                        ) : null}

                        <View style={styles.dividerContainer}>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <Text style={[styles.dividerText, { color: colors.textLight }]}>or</Text>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        </View>

                        <SocialAuthButton
                            strategy="google"
                            onPress={async () => {
                                try {
                                    await signInWithGoogle();
                                } catch (e: any) {
                                    Alert.alert('Google Sign-In Error', e.message);
                                }
                            }}
                        />
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={[styles.link, { color: colors.surface }]}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: SPACING.l,
        minHeight: height,
    },
    header: {
        marginBottom: SPACING.l,
        alignItems: 'center',
    },
    logo: {
        width: width * 0.5,
        height: 120,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
        ...FONTS.regular,
    },
    card: {
        borderRadius: 30,
        padding: SPACING.l,
        paddingVertical: SPACING.xl,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: SPACING.l,
    },
    forgotPasswordText: {
        fontSize: 14,
        ...FONTS.medium,
    },
    button: {
        marginTop: SPACING.s,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.xl,
        alignItems: 'center',
    },
    footerText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 16,
    },
    link: {
        fontSize: 16,
        ...FONTS.bold,
        textDecorationLine: 'underline',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: SPACING.m,
    },
    divider: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        marginHorizontal: SPACING.s,
        fontSize: 14,
    },
});
