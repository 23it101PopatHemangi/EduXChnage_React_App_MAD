import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './AuthContext';
import { supabase } from '../services/supabase';
import { useTheme } from './ThemeContext';
import { FONTS, SHADOWS, SPACING } from '../constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { navigationRef } from '../navigation/AppNavigator';

interface NotificationContextType {
    setActiveChat: (chatId: string | null) => void;
    unreadCount: number;
    resetUnreadCount: (conversationId?: string) => Promise<void>;
    connectionStatus: string;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const [activeChat, setActiveChatState] = useState<string | null>(null);
    const activeChatRef = useRef<string | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [connectionStatus, setConnectionStatus] = useState('CONNECTING');
    const [notification, setNotification] = useState<{ sender: any, content: string, conversationId: string } | null>(null);

    const slideAnim = useRef(new Animated.Value(-150)).current;
    const timeoutRef = useRef<any>(null);

    const setActiveChat = (id: string | null) => {
        console.log('[Notification] setActiveChat:', id);
        setActiveChatState(id);
        activeChatRef.current = id;
        if (id) {
            resetUnreadCount(id);
        }
    };

    const fetchInitialUnreadCount = async () => {
        if (!user) return;

        try {
            console.log('[Notification] 📥 Fetching initial unread count...');
            const { count, error } = await supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .eq('is_read', false)
                .neq('sender_id', user.id);

            if (error) throw error;
            console.log('[Notification] 📊 Initial unread count fetched:', count);
            setUnreadCount(count || 0);
        } catch (error) {
            console.error('[Notification] ❌ Error fetching initial unread count:', error);
        }
    };

    useEffect(() => {
        if (!user) {
            setUnreadCount(0);
            return;
        }

        fetchInitialUnreadCount();

        let channel: any = null;

        const setupSubscription = () => {
            if (!user) return;

            console.log(`[Notification] 🔄 Attempting connection (User: ${user.id.substring(0, 8)})...`);

            // Cleanup existing if any
            if (channel) {
                console.log('[Notification] 🧹 Cleaning up old channel instance');
                supabase.removeChannel(channel);
            }

            // Create a fresh channel name to bypass server-side stale sessions
            channel = supabase
                .channel(`notifs_${user.id.substring(0, 8)}_${Date.now()}`, {
                    config: {
                        broadcast: { self: false },
                        presence: { key: user.id },
                    }
                })
                .on('postgres_changes', {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                }, async (payload: any) => {
                    const newMessage = payload.new;
                    console.log('[Notification] 🟢 PAYLOAD RECEIVED:', payload);
                    console.log('[Notification] My ID:', user.id, 'Sender ID:', newMessage.sender_id);

                    // 1. Ignore if message is from me
                    if (newMessage.sender_id === user.id) {
                        console.log('[Notification] ℹ️ Ignored: Message from self');
                        return;
                    }

                    // 2. Ignore if I'm already in this chat
                    if (activeChatRef.current === newMessage.conversation_id) {
                        console.log('[Notification] ℹ️ Ignored: Already in chat (' + activeChatRef.current + ')');
                        return;
                    }

                    console.log('[Notification] ✅ Valid for notification! Content:', newMessage.content);

                    // Increment unread count for badge
                    setUnreadCount(prev => {
                        const next = prev + 1;
                        console.log('[Notification] New unreadCount state will be:', next);
                        return next;
                    });

                    // 3. Fetch sender info
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('id, full_name, avatar_url')
                        .eq('id', newMessage.sender_id)
                        .single();

                    showNotification(profile || { full_name: 'New Message' }, newMessage.content, newMessage.conversation_id);
                })
                .subscribe((status: string) => {
                    console.log('[Notification] 📡 Status:', status);
                    setConnectionStatus(status);

                    if (status === 'CHANNEL_ERROR') {
                        console.error('[Notification] ❌ Channel Error. Check Dashboard Replication/RLS.');
                    }

                    if (status === 'CLOSED' || status === 'TIMED_OUT') {
                        console.log(`[Notification] ⚠️ Connection ${status}. Resetting in 5s...`);
                        setTimeout(setupSubscription, 5000);
                    }
                });
        };

        setupSubscription();

        return () => {
            console.log('[Notification] 🛑 Final cleanup');
            if (channel) supabase.removeChannel(channel);
        };
    }, [user]); // ONLY depend on user

    const showNotification = (sender: any, content: string, conversationId: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        setNotification({ sender, content, conversationId });

        Animated.spring(slideAnim, {
            toValue: insets.top + (Platform.OS === 'ios' ? 0 : 10),
            useNativeDriver: true,
            tension: 50,
            friction: 7
        }).start();

        timeoutRef.current = setTimeout(hideNotification, 5000);
    };

    const hideNotification = () => {
        Animated.timing(slideAnim, {
            toValue: -150,
            duration: 300,
            useNativeDriver: true,
        }).start(() => setNotification(null));
    };

    const handlePress = () => {
        if (notification && navigationRef.isReady()) {
            navigationRef.navigate('Chat', {
                conversationId: notification.conversationId,
                recipient: notification.sender
            });
            hideNotification();
        }
    };

    const resetUnreadCount = async (conversationId?: string) => {
        if (!user) return;

        try {
            console.log(`[Notification] 🧹 Resetting unreadCount (Context: ${conversationId || 'Global'})`);

            if (conversationId) {
                // 1. Mark specific conversation as read in DB
                const { error } = await supabase
                    .from('messages')
                    .update({ is_read: true })
                    .eq('conversation_id', conversationId)
                    .neq('sender_id', user.id)
                    .eq('is_read', false);

                if (error) throw error;
                fetchInitialUnreadCount();
            } else {
                // 2. Mark ALL conversations as read for this user
                setUnreadCount(0); // Optimistic clear

                const { data: convs } = await supabase
                    .from('conversations')
                    .select('id')
                    .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`);

                if (convs && convs.length > 0) {
                    const ids = convs.map(c => c.id);
                    await supabase
                        .from('messages')
                        .update({ is_read: true })
                        .in('conversation_id', ids)
                        .neq('sender_id', user.id)
                        .eq('is_read', false);

                    console.log('[Notification] ✅ Global reset complete.');
                }
            }
        } catch (error) {
            console.error('[Notification] ❌ Error in resetUnreadCount:', error);
            fetchInitialUnreadCount(); // Sync back on filter failure
        }
    };

    return (
        <NotificationContext.Provider value={{ setActiveChat, unreadCount, resetUnreadCount, connectionStatus }}>
            {children}
            {notification && (
                <Animated.View
                    style={[
                        styles.toastContainer,
                        {
                            transform: [{ translateY: slideAnim }],
                            backgroundColor: colors.surface,
                            ...SHADOWS.large
                        }
                    ]}
                >
                    <TouchableOpacity onPress={handlePress} style={styles.toastContent}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
                            <Ionicons name="chatbubble-ellipses" size={24} color={colors.surface} />
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={[styles.senderName, { color: colors.text }]} numberOfLines={1}>
                                {notification.sender.full_name}
                            </Text>
                            <Text style={[styles.messagePreview, { color: colors.textSecondary }]} numberOfLines={1}>
                                {notification.content}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={hideNotification} style={styles.closeButton}>
                            <Ionicons name="close" size={20} color={colors.textLight} />
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Animated.View>
            )}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) throw new Error('useNotification must be used within NotificationProvider');
    return context;
};

const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: 0,
        left: 16,
        right: 16,
        borderRadius: 20,
        padding: 12,
        zIndex: 10000,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    toastContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    senderName: {
        fontSize: 16,
        ...FONTS.bold,
    },
    messagePreview: {
        fontSize: 14,
        ...FONTS.regular,
        marginTop: 2,
    },
    closeButton: {
        padding: 4,
        marginLeft: 8,
    },
});
