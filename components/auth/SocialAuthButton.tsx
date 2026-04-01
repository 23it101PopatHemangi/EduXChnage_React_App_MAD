import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

interface SocialAuthButtonProps {
    strategy: 'google' | 'apple';
    onPress: () => void;
    loading?: boolean;
}

export const SocialAuthButton = ({ strategy, onPress, loading }: SocialAuthButtonProps) => {
    const isGoogle = strategy === 'google';
    const { colors } = useTheme();

    return (
        <TouchableOpacity
            style={[styles.container, SHADOWS.small, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={onPress}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator size="small" color={colors.text} />
            ) : (
                <>
                    <Ionicons
                        name={isGoogle ? "logo-google" : "logo-apple"}
                        size={20}
                        color={colors.text}
                        style={{ marginRight: 10 }}
                    />
                    <Text style={[styles.text, { color: colors.text }]}>
                        Continue with {isGoogle ? 'Google' : 'Apple'}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: SPACING.m,
        borderRadius: 12,
        borderWidth: 1,
        width: '100%',
        marginBottom: SPACING.m,
        height: 50,
    },
    text: {
        fontSize: 16,
        ...FONTS.bold,
    },
});
