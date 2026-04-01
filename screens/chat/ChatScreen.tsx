import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotification } from '../../context/NotificationContext';

export const ChatScreen = () => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { user } = useAuth();
    const { setActiveChat, resetUnreadCount } = useNotification();
    const { conversationId: initialConversationId, recipient } = route.params;

    const [conversationId, setConversationId] = useState(initialConversationId);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const flatListRef = useRef<FlatList>(null);
    const channelRef = useRef<any>(null);

    // 1. Fetch/Create Conversation Logic
    useEffect(() => {
        const initChat = async () => {
            if (conversationId) {
                fetchMessages(conversationId);
                subscribeToMessages(conversationId);
            } else {
                // Check if conversation already exists (prevent duplicates)
                const { data: existingConv } = await supabase
                    .from('conversations')
                    .select('id')
                    .or(`and(participant1_id.eq.${user?.id},participant2_id.eq.${recipient.id}),and(participant1_id.eq.${recipient.id},participant2_id.eq.${user?.id})`)
                    .single();

                if (existingConv) {
                    setConversationId(existingConv.id);
                    fetchMessages(existingConv.id);
                    subscribeToMessages(existingConv.id);
                } else {
                    setLoading(false); // No messages yet, new chat
                }
            }
        };

        if (user && recipient) {
            initChat();
        }

        // Set active chat for notification suppression
        if (conversationId) {
            setActiveChat(conversationId);
        }

        return () => {
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
            }
            setActiveChat(null);
        };
    }, [user, recipient, conversationId, setActiveChat, resetUnreadCount]);

    const fetchMessages = async (convId: string) => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', convId)
            .order('created_at', { ascending: true }); // Oldest first for chat

        if (!error) {
            setMessages(data || []);
            setLoading(false);
            setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
        }
    };

    const subscribeToMessages = (convId: string) => {
        if (channelRef.current) {
            supabase.removeChannel(channelRef.current);
        }

        const channel = supabase
            .channel(`messages_${convId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `conversation_id=eq.${convId}`
            }, (payload) => {
                console.log('New message received:', payload);
                setMessages(prev => {
                    if (prev.some(m => m.id === payload.new.id)) return prev;
                    return [...prev, payload.new];
                });
                setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
            })
            .subscribe();

        channelRef.current = channel;
        return channel;
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || sending) return;
        setSending(true);

        try {
            let activeConversationId = conversationId;

            // Create conversation if it doesn't exist
            if (!activeConversationId) {
                const { data: newConv, error: createError } = await supabase
                    .from('conversations')
                    .insert({
                        participant1_id: user?.id,
                        participant2_id: recipient.id
                    })
                    .select()
                    .single();

                if (createError) throw createError;
                activeConversationId = newConv.id;
                setConversationId(newConv.id);
                subscribeToMessages(newConv.id);
            }

            // Send Message
            const { error: msgError } = await supabase
                .from('messages')
                .insert({
                    conversation_id: activeConversationId,
                    sender_id: user?.id,
                    content: newMessage.trim()
                });

            if (msgError) throw msgError;

            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMine = item.sender_id === user?.id;
        return (
            <View style={[
                styles.messageBubble,
                isMine ? [styles.myMessage, { backgroundColor: colors.primary }] : [styles.theirMessage, { backgroundColor: colors.surface }],
                !isMine && SHADOWS.small
            ]}>
                <Text style={[
                    styles.messageText,
                    isMine ? [styles.myMessageText, { color: colors.surface }] : [styles.theirMessageText, { color: colors.text }]
                ]}>{item.content}</Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header with Top Inset */}
            <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: insets.top + (Platform.OS === 'ios' ? 0 : 10) }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.surface} />
                </TouchableOpacity>

                <View style={styles.headerInfo}>
                    <View style={styles.avatarContainer}>
                        {recipient?.avatar_url ? (
                            <Image source={{ uri: recipient.avatar_url }} style={[styles.headerAvatar, { backgroundColor: colors.surfaceHighlight }]} />
                        ) : (
                            <View style={[styles.headerAvatar, styles.avatarPlaceholder, { backgroundColor: colors.surfaceHighlight }]}>
                                <Text style={[styles.avatarText, { color: colors.primary }]}>
                                    {recipient?.full_name?.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.headerName, { color: colors.surface }]}>{recipient?.full_name || 'Chat'}</Text>
                </View>
            </View>

            {/* Keyboard Interaction Wrap */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                style={{ flex: 1 }}
            >
                {/* Messages */}
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.messagesList}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        style={{ flex: 1 }}
                    />
                )}

                {/* Input with Bottom Inset */}
                <View style={[
                    styles.inputContainer,
                    {
                        backgroundColor: colors.surface,
                        borderTopColor: colors.background,
                        paddingBottom: insets.bottom > 0 ? insets.bottom + 15 : SPACING.m
                    }
                ]}>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
                        placeholder="Type a message..."
                        placeholderTextColor={colors.textLight}
                        value={newMessage}
                        onChangeText={setNewMessage}
                        multiline
                    />
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            { backgroundColor: colors.primary },
                            !newMessage.trim() && { backgroundColor: colors.textLight }
                        ]}
                        onPress={sendMessage}
                        disabled={!newMessage.trim() || sending}
                    >
                        <Ionicons name="send" size={20} color={colors.surface} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        ...SHADOWS.medium,
        zIndex: 10,
    },
    backButton: {
        padding: 8,
        marginRight: 16,
    },
    headerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
    },
    headerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 18,
        ...FONTS.bold,
    },
    headerName: {
        fontSize: 18,
        ...FONTS.bold,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    messagesList: {
        padding: SPACING.m,
        paddingBottom: 20,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 16,
        marginBottom: 8,
    },
    myMessage: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
        ...FONTS.medium,
    },
    myMessageText: {
        // color set in inline style
    },
    theirMessageText: {
        // color set in inline style
    },
    inputContainer: {
        flexDirection: 'row',
        padding: SPACING.m,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    input: {
        flex: 1,
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 12,
        fontSize: 16,
        maxHeight: 100,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
