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

export const RegisterScreen = () => {
    const navigation = useNavigation<any>();
    const { colors } = useTheme();
    const { signInWithGoogle } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!email || !password || !fullName) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });
        setLoading(false);

        if (error) {
            Alert.alert('Registration Failed', error.message);
        } else {
            Alert.alert('Success', 'Registration successful! Please check your email for verification.');
        }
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
                        <Text style={[styles.subtitle, { color: 'rgba(255,255,255,0.9)' }]}>Join our academic community</Text>
                    </View>

                    <View style={[styles.card, SHADOWS.large, { backgroundColor: colors.surface }]}>
                        {/* ... existing fields ... */}
                        <AppTextInput
                            placeholder="Full Name"
                            value={fullName}
                            onChangeText={setFullName}
                            icon="person-outline"
                        />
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

                        <AppButton
                            title="Sign Up"
                            onPress={handleRegister}
                            loading={loading}
                            style={styles.button}
                            fullWidth
                        />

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
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={[styles.link, { color: colors.surface }]}>Sign In</Text>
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
