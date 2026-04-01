import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, Alert, ScrollView, RefreshControl, Dimensions, TouchableOpacity, Switch, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AppButton } from '../../components/common/AppButton';
import { FONTS, SHADOWS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SkeletonItem } from '../../components/common/SkeletonResourceCard';


const { width } = Dimensions.get('window');

export const ProfileScreen = () => {
    const navigation = useNavigation<any>();
    const { user, signOut } = useAuth();
    const insets = useSafeAreaInsets();
    const { colors, isDark, toggleTheme } = useTheme();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchProfile = async () => {
        try {
            if (!user) return;

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) throw error;
            setProfile(data);
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [user]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchProfile();
    };

    const handleSignOut = async () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: signOut },
            ]
        );
    };

    const StatCard = ({ label, value, icon }: { label: string, value: string, icon: string }) => (
        <View style={[styles.statCard, SHADOWS.small, { backgroundColor: colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.surfaceHighlight }]}>
                <Ionicons name={icon as any} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
            <Text style={[styles.statLabel, { color: colors.textLight }]}>{label}</Text>
        </View>
    );

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {loading ? (
                <View style={{ alignItems: 'center', paddingTop: 80 }}>
                    <SkeletonItem width={120} height={120} style={{ borderRadius: 60, marginBottom: 16 }} />
                    <SkeletonItem width={150} height={24} style={{ marginBottom: 8 }} />
                    <SkeletonItem width={200} height={16} style={{ marginBottom: 40 }} />

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 24, marginBottom: 32 }}>
                        <SkeletonItem width={100} height={80} style={{ borderRadius: 16 }} />
                        <SkeletonItem width={100} height={80} style={{ borderRadius: 16 }} />
                        <SkeletonItem width={100} height={80} style={{ borderRadius: 16 }} />
                    </View>

                    <View style={{ width: '100%', paddingHorizontal: 24 }}>
                        <SkeletonItem width="100%" height={60} style={{ borderRadius: 12, marginBottom: 12 }} />
                        <SkeletonItem width="100%" height={60} style={{ borderRadius: 12, marginBottom: 12 }} />
                        <SkeletonItem width="100%" height={60} style={{ borderRadius: 12, marginBottom: 12 }} />
                    </View>
                </View>
            ) : (
                <View>
                    <View style={styles.header}>
                        <LinearGradient
                            colors={[colors.primary, colors.secondary]}
                            style={[styles.headerBackground, { height: 160 + insets.top }]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        />
                        <View style={[styles.profileContent, { marginTop: 90 + insets.top }]}>
                            <View style={[styles.avatarContainer, SHADOWS.medium]}>
                                {profile?.avatar_url ? (
                                    <Image source={{ uri: profile.avatar_url }} style={[styles.avatar, { borderColor: colors.surface }]} />
                                ) : (
                                    <View style={[styles.avatar, styles.avatarPlaceholder, { borderColor: colors.surface, backgroundColor: colors.surfaceHighlight }]}>
                                        <Text style={[styles.avatarText, { color: colors.primary }]}>
                                            {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                )}
                                <TouchableOpacity
                                    style={[styles.editBadge, { backgroundColor: colors.primary, borderColor: colors.surface }]}
                                    onPress={() => navigation.navigate('EditProfile', { profile })}
                                >
                                    <Ionicons name="pencil" size={16} color={colors.surface} />
                                </TouchableOpacity>
                            </View>
                            <Text style={[styles.name, { color: colors.text }]}>{profile?.full_name || 'User'}</Text>
                            <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
                        </View>
                    </View>

                    <View style={styles.statsContainer}>
                        <StatCard label="Resources" value="12" icon="document-text" />
                        <StatCard label="Downloads" value="45" icon="download" />
                        <StatCard label="Likes" value="128" icon="heart" />
                    </View>

                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
                        <View style={[styles.menuItem, { backgroundColor: colors.surface }]}>
                            <View style={[styles.menuIcon, { backgroundColor: isDark ? '#334155' : '#FEF3C7' }]}>
                                <Ionicons name={isDark ? "moon" : "sunny"} size={22} color={isDark ? '#FFF' : '#F59E0B'} />
                            </View>
                            <Text style={[styles.menuText, { color: colors.text }]}>Dark Mode</Text>
                            <Switch
                                value={isDark}
                                onValueChange={toggleTheme}
                                trackColor={{ false: '#767577', true: colors.primary }}
                                thumbColor={isDark ? '#fff' : '#f4f3f4'}
                            />
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>

                        <TouchableOpacity
                            style={[styles.menuItem, { backgroundColor: colors.surface }]}
                            onPress={() => navigation.navigate('EditProfile')}
                        >
                            <View style={[styles.menuIcon, { backgroundColor: '#E0E7FF' }]}>
                                <Ionicons name="person-outline" size={22} color={colors.primary} />
                            </View>
                            <Text style={[styles.menuText, { color: colors.text }]}>Edit Profile</Text>
                            <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.menuItem, { backgroundColor: colors.surface }]}
                            onPress={() => navigation.navigate('UpdatePassword')}
                        >
                            <View style={[styles.menuIcon, { backgroundColor: '#FFEBEA' }]}>
                                <Ionicons name="lock-closed-outline" size={22} color="#FF3B30" />
                            </View>
                            <Text style={[styles.menuText, { color: colors.text }]}>Change Password</Text>
                            <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.menuItem, { backgroundColor: colors.surface }]}
                            onPress={() => navigation.navigate('MyResources', { userId: user?.id })}
                        >
                            <View style={[styles.menuIcon, { backgroundColor: '#E5F1FF' }]}>
                                <Ionicons name="folder-open-outline" size={22} color="#007AFF" />
                            </View>
                            <Text style={[styles.menuText, { color: colors.text }]}>My Resources</Text>
                            <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
                        </TouchableOpacity>
                        <AppButton
                            title="Sign Out"
                            onPress={handleSignOut}
                            variant="ghost"
                            icon="log-out-outline"
                            style={[styles.button, styles.signOutButton]}
                            textStyle={{ color: colors.error }}
                            fullWidth
                        />
                    </View>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        marginBottom: SPACING.l,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    profileContent: {
        alignItems: 'center',
    },
    avatarContainer: {
        marginBottom: 16,
        position: 'relative',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 48,
        ...FONTS.bold,
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
    },
    name: {
        fontSize: 24,
        ...FONTS.bold,
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        ...FONTS.medium,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
        marginBottom: SPACING.xl,
    },
    statCard: {
        borderRadius: 16,
        padding: SPACING.m,
        alignItems: 'center',
        width: (width - SPACING.l * 2 - SPACING.m * 2) / 3,
    },
    statIcon: {
        marginBottom: 8,
        padding: 8,
        borderRadius: 12,
    },
    statValue: {
        fontSize: 18,
        ...FONTS.bold,
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
    },
    section: {
        paddingHorizontal: SPACING.l,
        paddingBottom: 40,
    },
    sectionTitle: {
        fontSize: 18,
        ...FONTS.bold,
        marginBottom: SPACING.m,
    },
    button: {
        marginBottom: SPACING.m,
        justifyContent: 'flex-start',
    },
    signOutButton: {
        // borderColor: COLORS.error, // Handled inline if needed or update AppButton to accept border color
        marginTop: SPACING.s,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        marginBottom: 8,
        borderRadius: 12,
        paddingHorizontal: 12,
        ...SHADOWS.small,
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    menuText: {
        flex: 1,
        fontSize: 16,
        ...FONTS.medium,
    },
});
