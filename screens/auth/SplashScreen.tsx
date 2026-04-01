import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions, Image } from 'react-native';
import { FONTS, SHADOWS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export const SplashScreen = () => {
    const { colors } = useTheme();

    return (
        <LinearGradient
            colors={['#FFFFFF', '#F0F4FF']} // Very light background
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            <View style={[styles.logoContainer]}>
                <Image
                    source={require('../../../assets/icon.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.textContainer}>
                <Text style={[styles.title, { color: colors.primary }]}>EduXchange</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Academic Resources Shared.</Text>
            </View>

            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textLight }]}>Initializing...</Text>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: width * 0.7,
        height: width * 0.7,
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 60,
    },
    title: {
        fontSize: 36,
        ...FONTS.heavy,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        ...FONTS.medium,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    loaderContainer: {
        position: 'absolute',
        bottom: 60,
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 13,
        ...FONTS.medium,
    },
});
