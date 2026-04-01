import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Image, Dimensions, TouchableOpacity, FlatList, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ResourceCard, Resource } from '../../components/common/ResourceCard';
import { SkeletonResourceCard } from '../../components/common/SkeletonResourceCard';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export const HomeScreen = () => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { user } = useAuth();
    const [recentResources, setRecentResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [greeting, setGreeting] = useState('');

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    useEffect(() => {
        setGreeting(getGreeting());
    }, []);

    const fetchRecentResources = async () => {
        try {
            const { data, error } = await supabase
                .from('resources')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(5);

            if (error) throw error;
            setRecentResources(data || []);
        } catch (error) {
            console.error('Error fetching recent resources:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchRecentResources();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchRecentResources();
    };

    const QuickAction = ({ icon, label, onPress, color }: { icon: string, label: string, onPress: () => void, color: string }) => (
        <TouchableOpacity style={[styles.actionCard, SHADOWS.small, { backgroundColor: colors.surface }]} onPress={onPress}>
            <View style={[styles.actionIcon, { backgroundColor: color }]}>
                <Ionicons name={icon as any} size={24} color={'#FFF'} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.text }]}>{label}</Text>
        </TouchableOpacity>
    );

    const CategoryChip = ({ label, icon }: { label: string, icon: string }) => (
        <TouchableOpacity style={[styles.categoryChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name={icon as any} size={16} color={colors.primary} style={{ marginRight: 6 }} />
            <Text style={[styles.categoryLabel, { color: colors.text }]}>{label}</Text>
        </TouchableOpacity>
    );

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <LinearGradient
                colors={[colors.primary, colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.headerGradient, { paddingTop: insets.top + 30 }]}
            >
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greetingText}>{greeting},</Text>
                        <Text style={styles.userNameText}>
                            {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Student'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.profileButton}
                        onPress={() => navigation.navigate('Profile')}
                    >
                        {user?.user_metadata?.avatar_url ? (
                            <Image source={{ uri: user.user_metadata.avatar_url }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatar, { backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }]}>
                                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 18 }}>
                                    {user?.email?.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.searchBar, { backgroundColor: colors.surface }]}
                    activeOpacity={0.9}
                    onPress={() => navigation.navigate('Resources')}
                >
                    <Ionicons name="search" size={20} color={colors.textLight} />
                    <Text style={[styles.searchText, { color: colors.textLight }]}>Search for resources...</Text>
                </TouchableOpacity>
            </LinearGradient>

            <View style={styles.actionsContainer}>
                <QuickAction
                    icon="cloud-upload"
                    label="Upload"
                    color="#4F46E5"
                    onPress={() => navigation.navigate('AddResource')}
                />
                <QuickAction
                    icon="library"
                    label="Library"
                    color="#F59E0B"
                    onPress={() => navigation.navigate('Resources')}
                />
                <QuickAction
                    icon="trending-up"
                    label="Trending"
                    color="#EC4899"
                    onPress={() => navigation.navigate('Resources')}
                />
            </View>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style="light" />
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {renderHeader()}

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Browse Categories</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesList}>
                        <CategoryChip label="Mathematics" icon="calculator" />
                        <CategoryChip label="Physics" icon="flask" />
                        <CategoryChip label="Computer Sci" icon="code-slash" />
                        <CategoryChip label="Chemistry" icon="beaker" />
                        <CategoryChip label="History" icon="time" />
                    </ScrollView>
                </View>

                <View style={[styles.section, { paddingBottom: 120 }]}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Just In 🚀</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Resources', { filter: 'all' })}>
                            <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <View>
                            {[1, 2, 3].map(i => (
                                <SkeletonResourceCard key={i} />
                            ))}
                        </View>
                    ) : recentResources.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="documents-outline" size={48} color={colors.textLight} />
                            <Text style={[styles.emptyText, { color: colors.text }]}>No recent uploads.</Text>
                            <Text style={[styles.emptySubtext, { color: colors.textLight }]}>Be the first to share something!</Text>
                        </View>
                    ) : (
                        recentResources.map((resource, index) => (
                            <ResourceCard
                                key={resource.id}
                                resource={resource}
                                onPress={() => navigation.navigate('ResourceDetail', { resource })}
                            />
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        marginBottom: SPACING.m,
    },
    headerGradient: {
        paddingBottom: 40,
        paddingHorizontal: SPACING.l,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.l,
    },
    greetingText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        ...FONTS.medium,
    },
    userNameText: {
        fontSize: 24,
        color: '#FFF',
        ...FONTS.bold,
    },
    profileButton: {
        padding: 2,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 24,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
        borderRadius: 16,
        ...SHADOWS.medium,
    },
    searchText: {
        marginLeft: SPACING.s,
        ...FONTS.regular,
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
        marginTop: -30,
    },
    actionCard: {
        borderRadius: 20,
        padding: SPACING.m,
        alignItems: 'center',
        width: (width - 60) / 3,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 12,
        ...FONTS.bold,
    },
    section: {
        paddingHorizontal: SPACING.l,
        marginBottom: SPACING.l,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    sectionTitle: {
        fontSize: 18,
        ...FONTS.bold,
    },
    seeAllText: {
        fontSize: 14,
        ...FONTS.bold,
    },
    categoriesList: {
        flexDirection: 'row',
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 24,
        marginRight: SPACING.s,
        borderWidth: 1,
    },
    categoryLabel: {
        fontSize: 14,
        ...FONTS.medium,
    },
    loadingText: {
        textAlign: 'center',
        marginTop: 20,
    },
    emptyState: {
        alignItems: 'center',
        padding: 40,
        opacity: 0.7,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 10,
        ...FONTS.bold,
    },
    emptySubtext: {
        fontSize: 14,
    },
});
