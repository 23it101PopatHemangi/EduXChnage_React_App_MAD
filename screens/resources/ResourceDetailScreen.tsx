import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Image, Dimensions, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Resource } from '../../components/common/ResourceCard';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { AppButton } from '../../components/common/AppButton';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

type ParamList = {
    ResourceDetail: { resource: Resource };
};

const { width } = Dimensions.get('window');

export const ResourceDetailScreen = () => {
    const route = useRoute<RouteProp<ParamList, 'ResourceDetail'>>();
    const { resource } = route.params;
    const { user } = useAuth(); // Need to check if it's my own resource
    const navigation = useNavigation<any>(); // Need navigation prop

    const [uploaderProfile, setUploaderProfile] = React.useState<any>(null);

    React.useEffect(() => {
        const fetchUploader = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', resource.user_id)
                .single();
            if (data) setUploaderProfile(data);
        };
        fetchUploader();
    }, [resource.user_id]);

    const handleDownload = () => {
        if (resource.file_url) {
            Linking.openURL(resource.file_url);
        }
    };

    const insets = useSafeAreaInsets();
    const { colors } = useTheme();

    const getIconInfo = (type: string) => {
        switch (type?.toLowerCase()) {
            case 'pdf': return { name: 'document-text', color: '#FF3B30' };
            case 'video': return { name: 'play-circle', color: '#5856D6' };
            case 'image': return { name: 'image', color: '#FF9500' };
            case 'link': return { name: 'link', color: '#007AFF' };
            default: return { name: 'document', color: colors.surface };
        }
    };

    // Fallback for name if profile not found yet
    const uploaderName = uploaderProfile?.full_name || 'Uploader';
    const uploaderAvatar = uploaderProfile?.avatar_url;

    const iconInfo = getIconInfo(resource.type);

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]} bounces={false}>
            <LinearGradient
                colors={[colors.primary, colors.secondary]}
                style={[styles.header, { paddingTop: insets.top }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <TouchableOpacity
                    style={[styles.backButton, { top: insets.top + 10 }]}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color={colors.surface} />
                </TouchableOpacity>
                <View style={[styles.iconCircle, { backgroundColor: colors.surface }]}>
                    <Ionicons name={iconInfo.name as any} size={60} color={colors.primary} />
                </View>
            </LinearGradient>

            <View style={styles.content}>
                <View style={styles.metaContainer}>
                    <View style={[styles.badge, { backgroundColor: colors.surfaceHighlight }]}>
                        <Text style={[styles.badgeText, { color: colors.primary }]}>{resource.type}</Text>
                    </View>
                    <Text style={[styles.date, { color: colors.textLight }]}>{new Date(resource.created_at).toLocaleDateString()}</Text>
                </View>

                <Text style={[styles.title, { color: colors.text }]}>{resource.title}</Text>
                <Text style={[styles.subject, { color: colors.primary }]}>{resource.subject}</Text>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
                <Text style={[styles.description, { color: colors.textSecondary }]}>{resource.description || 'No description provided.'}</Text>

                <View style={styles.actionContainer}>
                    <View style={styles.actionButtons}>
                        <AppButton
                            title="Download"
                            onPress={handleDownload}
                            icon="download-outline"
                            style={{ flex: 1, marginRight: 8 }}
                        />
                        {user?.id !== resource.user_id && (
                            <AppButton
                                title="Message"
                                onPress={() => navigation.navigate('Chat', {
                                    recipient: {
                                        id: resource.user_id,
                                        full_name: uploaderName,
                                        avatar_url: uploaderAvatar
                                    }
                                })}
                                variant="secondary"
                                icon="chatbubble-ellipses-outline"
                                style={{ flex: 1, marginLeft: 8 }}
                            />
                        )}
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        height: 250,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.large,
    },
    backButton: {
        position: 'absolute',
        left: 20,
        zIndex: 10,
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    content: {
        padding: SPACING.l,
        marginTop: -40,
    },
    metaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.m,
        paddingHorizontal: SPACING.s,
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 12,
        ...FONTS.bold,
        textTransform: 'uppercase',
    },
    date: {
        fontSize: 14,
        ...FONTS.medium,
    },
    title: {
        fontSize: 28,
        ...FONTS.bold,
        textAlign: 'center',
        marginBottom: 8,
    },
    subject: {
        fontSize: 18,
        textAlign: 'center',
        ...FONTS.medium,
    },
    divider: {
        height: 1,
        marginVertical: SPACING.l,
    },
    sectionTitle: {
        fontSize: 18,
        ...FONTS.bold,
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        ...FONTS.regular,
    },
    actionButtons: {
        flexDirection: 'row',
        marginTop: SPACING.l,
        marginBottom: SPACING.xl,
    },
    actionContainer: {
        marginTop: SPACING.xl,
        marginBottom: SPACING.xl,
    },
});
