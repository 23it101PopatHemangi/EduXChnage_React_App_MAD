import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { AppTextInput } from '../../components/common/AppTextInput';
import { AppButton } from '../../components/common/AppButton';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export const ForgotPasswordScreen = () => {
    const { colors } = useTheme();
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: 'eduxchange://reset-password', // Deep link if app supports it, otherwise it just sends email
            });

            if (error) throw error;

            Alert.alert(
                'Check your email',
                'We have sent a password reset link to your email address.',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
        } catch (error: any) {
            if (error.status === 429 || error.message?.includes('rate limit') || error.message?.includes('limit exceeded')) {
                Alert.alert('Too Many Requests', 'Please wait a minute before requesting another password reset email.');
            } else {
                Alert.alert('Error', error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.title, { color: colors.text }]}>Reset Password</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Enter your email to receive a reset link</Text>
                </View>

                <View style={[styles.card, SHADOWS.medium, { backgroundColor: colors.surface }]}>
                    <AppTextInput
                        placeholder="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        icon="mail-outline"
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <AppButton
                        title="Send Reset Link"
                        onPress={handleResetPassword}
                        loading={loading}
                        style={styles.button}
                        fullWidth
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: SPACING.l,
        justifyContent: 'center',
    },
    header: {
        marginBottom: SPACING.xl,
    },
    backButton: {
        marginBottom: SPACING.m,
    },
    title: {
        fontSize: 32,
        ...FONTS.heavy,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        ...FONTS.medium,
    },
    card: {
        borderRadius: 24,
        padding: SPACING.l,
    },
    button: {
        marginTop: SPACING.m,
    },
});
