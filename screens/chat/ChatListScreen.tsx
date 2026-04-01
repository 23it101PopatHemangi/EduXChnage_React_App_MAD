import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { useNotification } from '../../context/NotificationContext';

export const ChatListScreen = () => {
    const navigation = useNavigation<any>();
    const { user } = useAuth();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const { resetUnreadCount } = useNotification();
    const [conversations, setConversations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchConversations = async () => {
        if (!user) return;

        try {
            // 1. Fetch conversations where user is participant
            const { data: convs, error } = await supabase
                .from('conversations')
                .select('*')
                .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`)
                .order('updated_at', { ascending: false });

            if (error) throw error;

            if (!convs || convs.length === 0) {
                setConversations([]);
                setLoading(false);
                setRefreshing(false);
                return;
            }

            // 2. Identify the "other" user in each conversation
            const otherUserIds = convs.map(c =>
                c.participant1_id === user.id ? c.participant2_id : c.participant1_id
            );

            // 3. Fetch profiles for those users
            const { data: profiles, error: profileError } = await supabase
                .from('profiles')
                .select('id, full_name, avatar_url')
                .in('id', otherUserIds);

            if (profileError) throw profileError;

            // 4. Merge data
            const formattedConversations = convs.map(c => {
                const otherId = c.participant1_id === user.id ? c.participant2_id : c.participant1_id;
                const otherProfile = profiles?.find(p => p.id === otherId);

                return {
                    ...c,
                    otherUser: otherProfile || { full_name: 'Unknown User', avatar_url: null }
                };
            });

            setConversations(formattedConversations);

        } catch (error) {
            console.error('Error fetching chats:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchConversations();
            resetUnreadCount();
        }, [user, resetUnreadCount, fetchConversations])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchConversations();
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.chatItem, { backgroundColor: colors.surface }]}
            onPress={() => navigation.navigate('Chat', {
                conversationId: item.id,
                recipient: item.otherUser
            })}
        >
            <View style={styles.avatarContainer}>
                {item.otherUser.avatar_url ? (
                    <Image source={{ uri: item.otherUser.avatar_url }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: colors.surfaceHighlight }]}>
                        <Text style={[styles.avatarText, { color: colors.primary }]}>
                            {item.otherUser.full_name?.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                )}
            </View>
            <View style={styles.chatContent}>
                <View style={styles.chatHeader}>
                    <Text style={[styles.name, { color: colors.text }]}>{item.otherUser.full_name}</Text>
                    <Text style={[styles.time, { color: colors.textLight }]}>
                        {formatDistanceToNow(new Date(item.updated_at), { addSuffix: false }).replace('about ', '')}
                    </Text>
                </View>
                <Text style={[styles.lastMessage, { color: colors.textSecondary }]} numberOfLines={1}>
                    Tap to view conversation...
                </Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: insets.top + 30 }]}>
                <Text style={[styles.headerTitle, { color: colors.surface }]}>Messages</Text>
            </View>

            <FlatList
                data={conversations}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="chatbubbles-outline" size={64} color={colors.textLight} />
                            <Text style={[styles.emptyText, { color: colors.text }]}>No messages yet</Text>
                            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Contact a resource uploader to start chatting!</Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingBottom: 20,
        paddingHorizontal: SPACING.l,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        ...SHADOWS.medium,
    },
    headerTitle: {
        fontSize: 28,
        ...FONTS.bold,
    },
    listContent: {
        padding: SPACING.l,
    },
    chatItem: {
        flexDirection: 'row',
        padding: SPACING.m,
        borderRadius: 16,
        marginBottom: SPACING.m,
        ...SHADOWS.small,
        alignItems: 'center',
    },
    avatarContainer: {
        marginRight: SPACING.m,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#E0E7FF', // Fallback
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 56,
        height: 56,
        borderRadius: 28,
    },
    avatarText: {
        fontSize: 24,
        ...FONTS.bold,
    },
    chatContent: {
        flex: 1,
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    name: {
        fontSize: 16,
        ...FONTS.bold,
    },
    time: {
        fontSize: 12,
    },
    lastMessage: {
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        ...FONTS.bold,
        marginTop: SPACING.m,
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
    },
});
