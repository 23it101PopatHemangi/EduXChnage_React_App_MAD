// Theme Definitions
export type ThemeColors = typeof LIGHT_THEME;

export const LIGHT_THEME = {
    primary: '#2563EB', // Royal Blue
    secondary: '#0F172A', // Dark Navy
    accent: '#F59E0B', // Amber
    background: '#F1F5F9', // Slate 100
    surface: '#FFFFFF',
    surfaceHighlight: '#E2E8F0',
    text: '#1E293B', // Slate 800
    textSecondary: '#64748B',
    textLight: '#94A3B8',
    gradientStart: '#1E40AF',
    gradientEnd: '#3B82F6',
    border: '#E2E8F0',
    error: '#EF4444',
    success: '#10B981',
    shadowColor: '#0F172A',
    isDark: false,
};

export const DARK_THEME = {
    primary: '#3B82F6', // Lighter Blue for Dark Mode
    secondary: '#1E293B', // Slate 800
    accent: '#FBBF24', // Lighter Amber
    background: '#0F172A', // Slate 900
    surface: '#1E293B', // Slate 800
    surfaceHighlight: '#334155', // Slate 700
    text: '#F8FAFC', // Slate 50
    textSecondary: '#94A3B8', // Slate 400
    textLight: '#64748B', // Slate 500
    gradientStart: '#172554', // Darker Blue
    gradientEnd: '#2563EB', // Blue 600
    border: '#334155', // Slate 700
    error: '#F87171', // Red 400
    success: '#34D399', // Emerald 400
    shadowColor: '#000000',
    isDark: true,
};

// Deprecated: Backwards compatibility during refactor (Points to Light)
export const COLORS = LIGHT_THEME;

export const SHADOWS = {
    small: {
        shadowColor: 'rgba(15, 23, 42, 0.08)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: 'rgba(15, 23, 42, 0.12)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: 'rgba(15, 23, 42, 0.16)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const SPACING = {
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 40,
};

export const FONTS = {
    regular: { fontWeight: '400' },
    medium: { fontWeight: '500' },
    bold: { fontWeight: '600' },
    heavy: { fontWeight: '800' },
} as const;
