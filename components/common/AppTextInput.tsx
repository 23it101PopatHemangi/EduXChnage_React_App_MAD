import React, { useState } from 'react';
import { TextInput, StyleSheet, View, Text, ViewStyle, KeyboardTypeOptions, Animated } from 'react-native';
import { SHADOWS, FONTS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

type Props = {
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    icon?: keyof typeof Ionicons.glyphMap;
    secureTextEntry?: boolean;
    keyboardType?: KeyboardTypeOptions;
    error?: string;
    containerStyle?: ViewStyle;
    multiline?: boolean;
    numberOfLines?: number;
};

export const AppTextInput = ({
    value,
    onChangeText,
    placeholder,
    icon,
    secureTextEntry,
    keyboardType,
    error,
    containerStyle,
    multiline,
    numberOfLines
}: Props) => {
    const { colors } = useTheme();
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.container, containerStyle]}>
            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    shadowColor: colors.shadowColor
                },
                isFocused && { borderColor: colors.primary, backgroundColor: colors.surfaceHighlight },
                error ? { borderColor: colors.error } : null,
                multiline && { height: 'auto', minHeight: 120, alignItems: 'flex-start', paddingTop: 16 }
            ]}>
                {icon && (
                    <Ionicons
                        name={icon}
                        size={22}
                        color={isFocused ? colors.primary : colors.textSecondary}
                        style={[styles.icon, multiline && { marginTop: 4 }]}
                    />
                )}
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textLight}
                    secureTextEntry={secureTextEntry}
                    keyboardType={keyboardType}
                    style={[styles.input, { color: colors.text }, multiline && styles.multilineInput]}
                    autoCapitalize="none"
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    textAlignVertical={multiline ? 'top' : 'center'}
                />
            </View>
            {error && (
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={14} color={colors.error} />
                    <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 60,
        borderWidth: 1.5,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    icon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: '100%',
        fontSize: 16,
        ...FONTS.medium,
    },
    multilineInput: {
        height: '100%',
        textAlignVertical: 'top',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        marginLeft: 4,
    },
    errorText: {
        fontSize: 12,
        marginLeft: 4,
        ...FONTS.medium,
    },
});
