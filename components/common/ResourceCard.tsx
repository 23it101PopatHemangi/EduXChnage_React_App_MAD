import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export type Resource = {
    id: string;
    title: string;
    description: string;
    subject: string;
    type: string;
    created_at: string;
    user_id: string;
    file_url?: string;
};

type Props = {
    resource: Resource;
    onPress: () => void;
};

export const ResourceCard = ({ resource, onPress }: Props) => {
    const { colors } = useTheme();

    const getIconInfo = (type: string) => {
        switch (type?.toLowerCase()) {
            case 'pdf': return { name: 'document-text', color: '#FF3B30', bg: '#FFEBEA' };
            case 'video': return { name: 'play-circle', color: '#5856D6', bg: '#EFEEFF' };
            case 'image': return { name: 'image', color: '#FF9500', bg: '#FFF5E5' };
            case 'link': return { name: 'link', color: '#007AFF', bg: '#E5F1FF' };
            default: return { name: 'document', color: colors.textSecondary, bg: colors.background };
        }
    };

    const iconInfo = getIconInfo(resource.type);

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out this resource: ${resource.title}\n${resource.description || ''}\n${resource.file_url || ''}`,
            });
        } catch (error: any) {
            Alert.alert(error.message);
        }
    };

    const [isBookmarked, setIsBookmarked] = React.useState(false);

    return (
        <View style={[styles.cardContainer, SHADOWS.small, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity
                style={styles.container}
                onPress={onPress}
                activeOpacity={0.9}
            >
                <View style={[styles.iconContainer, { backgroundColor: iconInfo.bg }]}>
                    <Ionicons name={iconInfo.name as any} size={28} color={iconInfo.color} />
                </View>

                <View style={styles.contentContainer}>
                    <View style={styles.headerRow}>
                        <Text style={[styles.typeTag, { color: colors.textSecondary }]}>{resource.type}</Text>
                        <Text style={[styles.date, { color: colors.textLight }]}>{new Date(resource.created_at).toLocaleDateString()}</Text>
                    </View>

                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{resource.title}</Text>
                    <Text style={[styles.subject, { color: colors.primary }]}>{resource.subject}</Text>
                </View>
            </TouchableOpacity>

            {/* Modern Action Bar */}
            <View style={[styles.actionBar, { borderTopColor: colors.border, backgroundColor: colors.surfaceHighlight }]}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => setIsBookmarked(!isBookmarked)}
                >
                    <Ionicons
                        name={isBookmarked ? "bookmark" : "bookmark-outline"}
                        size={20}
                        color={isBookmarked ? colors.primary : colors.textLight}
                    />
                    <Text style={[styles.actionText, { color: isBookmarked ? colors.primary : colors.textLight }, isBookmarked && styles.actionTextActive]}>
                        {isBookmarked ? 'Saved' : 'Save'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                    <Ionicons name="share-social-outline" size={20} color={colors.textLight} />
                    <Text style={[styles.actionText, { color: colors.textLight }]}>Share</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        borderWidth: 1,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    typeTag: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    date: {
        fontSize: 11,
        ...FONTS.regular,
    },
    title: {
        fontSize: 16,
        marginBottom: 4,
        ...FONTS.bold,
        lineHeight: 22,
    },
    subject: {
        fontSize: 13,
        ...FONTS.medium,
    },
    actionBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
    },
    actionText: {
        marginLeft: 6,
        fontSize: 13,
        ...FONTS.medium,
    },
    actionTextActive: {
        fontWeight: 'bold',
    },
});
