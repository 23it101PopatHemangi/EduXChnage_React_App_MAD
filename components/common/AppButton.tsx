import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, Dimensions, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SHADOWS, FONTS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

type Props = {
    title: string;
    onPress: () => void;
    loading?: boolean;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    style?: StyleProp<ViewStyle>;
    textStyle?: TextStyle;
    icon?: keyof typeof Ionicons.glyphMap;
    fullWidth?: boolean;
};

const { width } = Dimensions.get('window');

export const AppButton = ({
    title,
    onPress,
    loading = false,
    variant = 'primary',
    style,
    textStyle,
    icon,
    fullWidth = false
}: Props) => {
    const { colors } = useTheme();

    const isPrimary = variant === 'primary';
    const isSecondary = variant === 'secondary';
    const isOutline = variant === 'outline';
    const isGhost = variant === 'ghost';

    const content = (
        <React.Fragment>
            {loading ? (
                <ActivityIndicator color={isOutline || isGhost ? colors.primary : colors.surface} />
            ) : (
                <>
                    {icon && (
                        <Ionicons
                            name={icon}
                            size={20}
                            color={isOutline || isGhost ? colors.primary : colors.surface}
                            style={styles.icon}
                        />
                    )}
                    <Text style={[
                        styles.text,
                        isOutline || isGhost ? { color: colors.primary } : { color: '#FFFFFF' },
                        textStyle
                    ]}>
                        {title}
                    </Text>
                </>
            )}
        </React.Fragment>
    );

    const containerStyles = [
        styles.button,
        fullWidth && styles.fullWidth,
        isOutline && { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
        isSecondary && { backgroundColor: colors.secondary },
        (isPrimary || isSecondary) && SHADOWS.medium,
        style,
    ];

    if (isPrimary) {
        return (
            <TouchableOpacity onPress={onPress} disabled={loading} activeOpacity={0.8} style={[SHADOWS.medium, style, fullWidth && { width: '100%' }]}>
                <LinearGradient
                    colors={[colors.gradientStart, colors.gradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.button, fullWidth && styles.fullWidth]}
                >
                    {content}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            style={containerStyles}
            onPress={onPress}
            disabled={loading}
            activeOpacity={0.7}
        >
            {content}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14, // Slightly reduced for sleeker look
        paddingHorizontal: 24,
        borderRadius: 12, // Reduced from 16 for professional look
        minHeight: 52,
    },
    fullWidth: {
        width: '100%',
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
    },
    text: {
        fontSize: 16,
        letterSpacing: 0.5, // Added letter spacing
        ...FONTS.bold,
    },
    icon: {
        marginRight: 8,
    },
});
