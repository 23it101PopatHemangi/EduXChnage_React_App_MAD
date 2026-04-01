import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Dimensions, StatusBar, TextInput, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { ResourceCard, Resource } from '../../components/common/ResourceCard';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

import { useRoute } from '@react-navigation/native';
import { AppTextInput } from '../../components/common/AppTextInput';
import { SkeletonResourceCard } from '../../components/common/SkeletonResourceCard';


import { useAuth } from '../../context/AuthContext';

export const ResourceListScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { user } = useAuth(); // Get current user
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // Determine initial filter based on route params
    const initialFilter = route.params?.userId ? 'mine' : 'all';
    const [filter, setFilter] = useState<'all' | 'mine'>(initialFilter);

    const initialQuery = route.params?.searchQuery || '';
    const [searchQuery, setSearchQuery] = useState(initialQuery);

    const [resources, setResources] = useState<Resource[]>([]);

    useEffect(() => {
        if (route.params?.filter) {
            setFilter(route.params.filter);
        } else if (route.params?.userId) {
            setFilter('mine');
        }
    }, [route.params]);
    const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchResources = async () => {
        setLoading(true);
        try {
            let query = supabase
                .from('resources')
                .select('*')
                .order('created_at', { ascending: false });

            if (filter === 'mine') {
                if (!user?.id) {
                    setResources([]);
                    return;
                }
                // Show ONLY my resources
                query = query.eq('user_id', user.id);
            } else {
                // Show ONLY public resources
                query = query.eq('is_public', true);
            }

            const { data, error } = await query;

            if (error) throw error;
            setResources(data || []);
            setFilteredResources(data || []);
        } catch (error) {
            console.error('Error fetching resources:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, [filter, user]); // Re-fetch when filter or user changes

    useEffect(() => {
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const filtered = resources.filter(r =>
                r.title.toLowerCase().includes(query) ||
                r.subject.toLowerCase().includes(query) ||
                r.description?.toLowerCase().includes(query)
            );
            setFilteredResources(filtered);
        } else {
            setFilteredResources(resources);
        }
    }, [searchQuery, resources]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchResources();
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={[colors.primary, colors.secondary]}
                style={[styles.headerBackground, { height: 240 + insets.top, paddingTop: insets.top + 30 }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Discover</Text>
                    <Text style={styles.headerSubtitle}>Latest academic resources</Text>

                    {/* FILTER TOGGLE */}
                    <View style={styles.filterContainer}>
                        <TouchableOpacity
                            style={[styles.filterButton, filter === 'all' && { backgroundColor: colors.surface }]}
                            onPress={() => setFilter('all')}
                        >
                            <Text style={[styles.filterText, filter === 'all' && { color: colors.primary }]}>All Resources</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.filterButton, filter === 'mine' && { backgroundColor: colors.surface }]}
                            onPress={() => setFilter('mine')}
                        >
                            <Text style={[styles.filterText, filter === 'mine' && { color: colors.primary }]}>My Uploads</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
                        <Ionicons name="search" size={20} color={colors.primary} style={styles.searchIcon} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder="Search topics, subjects..."
                            placeholderTextColor={colors.textLight}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color={colors.textLight} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: colors.surface }]}
                    onPress={() => navigation.navigate('AddResource')}
                    activeOpacity={0.8}
                >
                    <Ionicons name="add" size={32} color={colors.primary} />
                </TouchableOpacity>
            </LinearGradient>

            {loading ? (
                <View style={styles.listContent}>
                    {[1, 2, 3, 4].map(i => (
                        <SkeletonResourceCard key={i} />
                    ))}
                </View>
            ) : (
                <FlatList
                    data={filteredResources}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item, index }) => (
                        <ResourceCard
                            resource={item}
                            onPress={() => navigation.navigate('ResourceDetail', { resource: item })}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Ionicons name={filter === 'mine' ? "folder-open-outline" : "search-outline"} size={80} color={colors.textLight} style={{ marginBottom: 16 }} />
                            <Text style={[styles.emptyText, { color: colors.text }]}>
                                {filter === 'mine' ? "You haven't uploaded anything yet" : "No results found"}
                            </Text>
                            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                                {filter === 'mine' ? "Tap the + button to share a resource!" : "Try adjusting your search"}
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBackground: {
        paddingHorizontal: SPACING.l,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        marginBottom: SPACING.m,
    },
    filterContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
        padding: 4,
        marginBottom: 16,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 8,
    },
    filterButtonActive: {
        // backgroundColor: COLORS.surface, // Handled inline
    },
    filterText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        ...FONTS.bold,
    },
    filterTextActive: {
        // color: COLORS.primary, // Handled inline
    },
    headerContent: {
    },
    headerTitle: {
        fontSize: 34,
        color: '#FFFFFF', // Title always white on gradient
        ...FONTS.heavy,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 4,
        marginBottom: 20,
        ...FONTS.medium,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 50,
        ...SHADOWS.small,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        height: '100%',
        fontSize: 16,
        ...FONTS.medium,
    },
    fab: {
        position: 'absolute',
        right: 24,
        bottom: 12, // Move FAB inside the list area or adjust relative to parent
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF',
        ...SHADOWS.medium,
        zIndex: 10,
    },
    listContent: {
        padding: SPACING.l,
        paddingTop: SPACING.xl,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.xl,
        marginTop: 40,
    },
    emptyText: {
        fontSize: 20,
        ...FONTS.bold,
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
});
