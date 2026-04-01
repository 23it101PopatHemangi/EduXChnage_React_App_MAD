import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../context/AuthContext';
import { AppTextInput } from '../../components/common/AppTextInput';
import { AppButton } from '../../components/common/AppButton';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export const EditProfileScreen = () => {
    const { colors } = useTheme();
    const navigation = useNavigation();
    const { user } = useAuth();
    const route = useRoute<any>();
    const initialProfile = route.params?.profile || {};

    const [fullName, setFullName] = useState(initialProfile.full_name || '');
    const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatar_url || '');
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets[0].base64) {
            uploadAvatar(result.assets[0].base64);
        }
    };

    const uploadAvatar = async (base64: string) => {
        try {
            setLoading(true);
            const fileName = `${user?.id}/avatar_${Date.now()}.png`;

            // Convert base64 straight to ArrayBuffer using utility seems cleaner but here we have base64 from image picker directly
            // ImagePicker returns base64 string, so we can just decode it
            // But let's be consistent and safe with our decode function from utils

            // Note: ImagePicker base64 does not have data:image... prefix usually
            const arrayBuffer = Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;

            const { error: uploadError } = await supabase.storage
                .from('resources')
                .upload(fileName, arrayBuffer, {
                    contentType: 'image/png',
                    upsert: true,
                });

            if (uploadError) throw uploadError;

            const { data } = supabase.storage.from('resources').getPublicUrl(fileName);
            // Add a timestamp to force refresh if URL is same
            setAvatarUrl(data.publicUrl + '?t=' + Date.now());
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', 'Failed to upload image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async () => {
        try {
            setLoading(true);
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: fullName,
                    avatar_url: avatarUrl,
                    updated_at: new Date(),
                })
                .eq('id', user?.id);

            if (error) throw error;

            Alert.alert('Success', 'Profile updated successfully');
            navigation.goBack();
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
            <View style={styles.avatarSection}>
                <View style={[styles.avatarContainer, SHADOWS.medium]}>
                    {avatarUrl ? (
                        <Image source={{ uri: avatarUrl }} style={[styles.avatar, { borderColor: colors.surface }]} />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: colors.surfaceHighlight }]}>
                            <Ionicons name="person" size={48} color={colors.textLight} />
                        </View>
                    )}
                    <TouchableOpacity style={[styles.cameraButton, { backgroundColor: colors.primary, borderColor: colors.surface }]} onPress={pickImage}>
                        <Ionicons name="camera" size={20} color={colors.surface} />
                    </TouchableOpacity>
                </View>
                <Text style={[styles.changePhotoText, { color: colors.textSecondary }]}>Tap icon to change photo</Text>
            </View>

            <View style={styles.form}>
                <AppTextInput
                    placeholder="Full Name"
                    value={fullName}
                    onChangeText={setFullName}
                    icon="person-outline"
                />

                <AppButton
                    title="Save Changes"
                    onPress={updateProfile}
                    loading={loading}
                    style={styles.button}
                    fullWidth
                />
                <AppButton
                    title="Cancel"
                    onPress={() => navigation.goBack()}
                    variant="ghost"
                    style={styles.cancelButton}
                    fullWidth
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: SPACING.l,
        alignItems: 'center',
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
        marginTop: SPACING.m,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 4,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    cameraButton: {
        position: 'absolute',
        bottom: 0,
        right: 8,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
    },
    changePhotoText: {
        fontSize: 14,
    },
    form: {
        width: '100%',
    },
    button: {
        marginTop: SPACING.m,
    },
    cancelButton: {
        marginTop: SPACING.s,
    },
});
