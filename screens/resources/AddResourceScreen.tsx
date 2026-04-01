import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '../../services/supabase';
import { AppTextInput } from '../../components/common/AppTextInput';
import { AppButton } from '../../components/common/AppButton';
import { SHADOWS, FONTS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { readFileAsArrayBuffer } from '../../utils/fileUtils';

export const AddResourceScreen = () => {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [subject, setSubject] = useState('');
    const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
    const [loading, setLoading] = useState(false);

    const pickFile = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                copyToCacheDirectory: true,
            });

            if (!result.canceled) {
                setFile(result.assets[0]);
            }
        } catch (err) {
            console.error('Error picking file:', err);
        }
    };

    const uploadResource = async () => {
        if (!title || !subject || !file) {
            Alert.alert('Error', 'Please fill in all fields and select a file');
            return;
        }

        setLoading(true);

        try {
            // 1. Upload file to Supabase Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

            // Use utility to read file (handles Base64 -> ArrayBuffer)
            const arrayBuffer = await readFileAsArrayBuffer(file.uri);

            const { error: uploadError } = await supabase.storage
                .from('resources')
                .upload(fileName, arrayBuffer, {
                    contentType: file.mimeType,
                    upsert: true,
                });

            if (uploadError) throw uploadError;

            // 2. Insert record into database
            const { data: publicUrlData } = supabase.storage
                .from('resources')
                .getPublicUrl(fileName);

            const { error: dbError } = await supabase
                .from('resources')
                .insert({
                    user_id: user?.id,
                    title,
                    description,
                    subject,
                    type: fileExt?.toUpperCase() || 'FILE',
                    file_url: publicUrlData.publicUrl,
                    is_public: true, // Default to public as requested
                });

            if (dbError) throw dbError;

            Alert.alert('Success', 'Resource uploaded successfully!');
            navigation.goBack();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to upload resource');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: colors.background }}>
            <ScrollView
                style={[styles.container, { backgroundColor: colors.background }]}
                contentContainerStyle={[
                    styles.content,
                    {
                        paddingTop: insets.top + (Platform.OS === 'ios' ? 0 : 20),
                        paddingBottom: insets.bottom + 40
                    }
                ]}
            >

                <View style={styles.header}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Upload Resource</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Share knowledge with the community</Text>
                </View>

                <View style={styles.form}>
                    <AppTextInput
                        placeholder="Resource Title"
                        value={title}
                        onChangeText={setTitle}
                        icon="text"
                    />

                    <AppTextInput
                        placeholder="Subject (e.g. Mathematics)"
                        value={subject}
                        onChangeText={setSubject}
                        icon="book-outline"
                    />

                    <AppTextInput
                        placeholder="Description"
                        value={description}
                        onChangeText={setDescription}
                        icon="information-circle-outline"
                        multiline
                        numberOfLines={4}
                    />

                    <TouchableOpacity
                        style={[
                            styles.uploadButton,
                            { borderColor: colors.primary, backgroundColor: colors.surfaceHighlight },
                            file && { borderColor: colors.success, backgroundColor: 'rgba(50, 215, 75, 0.1)', borderStyle: 'solid' }
                        ]}
                        onPress={pickFile}
                    >
                        <View style={[styles.iconCircle, { backgroundColor: colors.surface }, file && { backgroundColor: colors.success }]}>
                            <Ionicons name={file ? "document" : "cloud-upload-outline"} size={32} color={file ? colors.surface : colors.primary} />
                        </View>
                        <Text style={[styles.uploadText, { color: colors.text }]}>
                            {file ? file.name : 'Tap to select a file'}
                        </Text>
                        {file && <Text style={[styles.changeText, { color: colors.textSecondary }]}>Tap to change</Text>}
                    </TouchableOpacity>

                    <AppButton
                        title="Publish Resource"
                        onPress={uploadResource}
                        loading={loading}
                        style={styles.submitButton}
                        fullWidth
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: SPACING.l,
        paddingBottom: 40,
    },
    header: {
        marginBottom: SPACING.l,
    },
    headerTitle: {
        fontSize: 28,
        ...FONTS.heavy,
    },
    headerSubtitle: {
        fontSize: 16,
        ...FONTS.medium,
    },
    form: {
        marginTop: SPACING.s,
    },
    uploadButton: {
        borderWidth: 2,
        borderStyle: 'dashed',
        borderRadius: 20,
        padding: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 24,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    uploadText: {
        fontSize: 16,
        textAlign: 'center',
        ...FONTS.bold,
    },
    changeText: {
        fontSize: 12,
        marginTop: 4,
    },
    submitButton: {
        marginTop: 8,
    },
});
