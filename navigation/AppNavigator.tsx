import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNotification } from '../context/NotificationContext';

import { SplashScreen } from '../screens/auth/SplashScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { UpdatePasswordScreen } from '../screens/auth/UpdatePasswordScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ResourceListScreen } from '../screens/resources/ResourceListScreen';
import { ResourceDetailScreen } from '../screens/resources/ResourceDetailScreen';
import { AddResourceScreen } from '../screens/resources/AddResourceScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { ChatListScreen } from '../screens/chat/ChatListScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { supabase } from '../services/supabase';

export const navigationRef = createNavigationContainerRef<any>();

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
);

const HomeTab = () => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const { unreadCount } = useNotification();

    console.log('[AppNavigator] Current unreadCount for badge:', unreadCount);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: {
                    borderTopWidth: 0,
                    elevation: 10,
                    height: 60 + (insets.bottom > 0 ? insets.bottom - 10 : 0),
                    paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: any;

                    if (route.name === 'Feed') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Resources') {
                        iconName = focused ? 'library' : 'library-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    } else if (route.name === 'Chats') {
                        iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Feed" component={HomeScreen} />
            <Tab.Screen name="Resources" component={ResourceListScreen} />
            <Tab.Screen
                name="Chats"
                component={ChatListScreen}
                options={{
                    tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
                    tabBarBadgeStyle: { backgroundColor: colors.error }
                }}
            />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

const MainStack = () => {
    const { colors } = useTheme();
    return (
        <Stack.Navigator screenOptions={{
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.surface,
            headerTitleStyle: { fontWeight: 'bold' },
        }}>
            <Stack.Screen
                name="MainTabs"
                component={HomeTab}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="ResourceDetail"
                component={ResourceDetailScreen}
                options={{ title: 'Resource Details', headerTransparent: true }}
            />
            <Stack.Screen
                name="AddResource"
                component={AddResourceScreen}
                options={{ title: 'Upload Resource' }}
            />
            <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{ title: 'Edit Profile' }}
            />
            <Stack.Screen
                name="MyResources"
                component={ResourceListScreen}
                options={{ title: 'My Resources' }}
            />
            <Stack.Screen
                name="UpdatePassword"
                component={UpdatePasswordScreen}
                options={{ title: 'Reset Password', headerLeft: () => null }}
            />
            <Stack.Screen
                name="ChatList"
                component={ChatListScreen}
                options={{ title: 'Messages' }}
            />
            <Stack.Screen
                name="Chat"
                component={ChatScreen}
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
};

export const AppNavigator = () => {
    const { session, loading } = useAuth();

    React.useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                if (navigationRef.isReady()) {
                    navigationRef.navigate('UpdatePassword');
                }
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    if (loading) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer ref={navigationRef}>
            {session ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
    );
};
