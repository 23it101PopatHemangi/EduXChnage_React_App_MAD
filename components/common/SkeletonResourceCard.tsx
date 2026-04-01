import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import { SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

export const SkeletonItem = ({ width, height, style }: { width: number | string, height: number, style?: any }) => {
    const { colors } = useTheme();
    const animatedValue = new Animated.Value(0);

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const opacity = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <Animated.View style={[{ opacity, width, height, backgroundColor: colors.surfaceHighlight, borderRadius: 8 }, style]} />
    );
};

export const SkeletonResourceCard = () => {
    const { colors } = useTheme();

    return (
        <View style={[styles.card, SHADOWS.medium, { backgroundColor: colors.surface }]}>
            <View style={styles.header}>
                <SkeletonItem width={40} height={40} style={{ borderRadius: 20 }} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                    <SkeletonItem width="60%" height={16} style={{ marginBottom: 6 }} />
                    <SkeletonItem width="40%" height={12} />
                </View>
                <SkeletonItem width={24} height={24} style={{ borderRadius: 12 }} />
            </View>

            <View style={{ marginTop: 12 }}>
                <SkeletonItem width="90%" height={20} style={{ marginBottom: 8 }} />
                <SkeletonItem width="100%" height={14} style={{ marginBottom: 4 }} />
                <SkeletonItem width="80%" height={14} />
            </View>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
                <SkeletonItem width={60} height={24} style={{ borderRadius: 12 }} />
                <View style={{ flexDirection: 'row' }}>
                    <SkeletonItem width={30} height={16} style={{ marginRight: 16 }} />
                    <SkeletonItem width={30} height={16} />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        marginHorizontal: SPACING.l,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: SPACING.m,
        paddingTop: SPACING.s,
        borderTopWidth: 1,
    },
});
