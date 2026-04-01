# EduXchange App

A premium academic resource exchange platform built with React Native (Expo) and Supabase.

## Prerequisites

1.  **Node.js**: Ensure Node.js is installed.
2.  **Expo Go**: Install the Expo Go app on your Android/iOS device.
3.  **Supabase Account**: You need a Supabase project.

## Setup Instructions

### 1. Configure Supabase

1.  Go to [Supabase](https://supabase.com) and create a new project.
2.  Go to the **SQL Editor** in your Supabase dashboard.
3.  Copy the contents of `schema.sql` (found in the root of this project) and run it. This will create the necessary tables, storage buckets, and security policies.
4.  Get your **Project URL** and **anon Key** from Project Settings > API.

### 2. Configure App Secrets

Open `src/services/supabase.ts` and replace the placeholders:

```typescript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';
```

### 3. Install Dependencies

If you haven't already:

```bash
npm install
```

### 4. Run the App

Start the development server:

```bash
npx expo start
```

-   **Android**: Press `a` in the terminal to run on an Android emulator, or scan the QR code with the Expo Go app.
-   **iOS**: Press `i` in the terminal (Mac only) or scan the QR code.

## Architecture

-   **Navigation**: React Navigation (Stack + Bottom Tabs).
-   **State**: React Context (`AuthContext`).
-   **Backend**: Supabase (Auth, DB, Storage).
-   **UI**: Custom components using standard React Native + Expo Linear Gradient.

## Troubleshooting

-   **"The token '&&' is not a valid statement separator"**: This is a PowerShell error. Run commands separately or use `;`.
-   **Supabase Connection Error**: Check your URL and Key in `src/services/supabase.ts`. Ensure you have internet connection.

