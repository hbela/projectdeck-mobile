# Standalone Expo React Native App Setup Guide

## Prerequisites
- Node.js 20+ installed
- Your Fastify backend running on `http://localhost:3000` (or ngrok URL)
- Expo Go app on your phone (or Android Studio/Xcode for emulators)

## Step 1: Create New Expo App

Navigate to where you want to create the app (NOT inside the turborepo):

```powershell
cd C:\Users\Dell\Documents\dev\myapps\tutos\nextjs15
npx create-expo-app@latest my-better-t-mobile --template blank
cd my-better-t-mobile
```

## Step 2: Install Essential Dependencies

```powershell
npm install react-native-paper react-native-safe-area-context @react-navigation/native @react-navigation/native-stack expo-secure-store
npm install @tanstack/react-query axios
npm install @expo/vector-icons
```

## Step 3: Project Structure

Create the following folder structure:

```
my-better-t-mobile/
├── src/
│   ├── api/
│   │   └── client.ts
│   ├── components/
│   │   └── TaskCard.tsx
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   └── TasksScreen.tsx
│   ├── utils/
│   │   └── auth.ts
│   └── types/
│       └── index.ts
├── App.tsx
├── app.json
└── package.json
```

## Step 4: Configure Environment Variables

Create `.env` file in the root:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000
# Or use ngrok URL if needed:
# EXPO_PUBLIC_API_URL=https://your-ngrok-url.ngrok.io
```

**Important**: Replace `192.168.1.XXX` with your actual local IP address. You can find it by running:
```powershell
ipconfig
# Look for "IPv4 Address" under your active network adapter
```

## Step 5: Install dotenv support

```powershell
npm install dotenv
```

Update `app.json`:
```json
{
  "expo": {
    "name": "my-better-t-mobile",
    "slug": "my-better-t-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "extra": {
      "apiUrl": process.env.EXPO_PUBLIC_API_URL
    }
  }
}
```

## Step 6: Setup API Client

Create `src/api/client.ts`:

```typescript
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
  withCredentials: true,
});

// Add token to requests
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.Cookie = `better-auth.session_token=${token}`;
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('auth_token');
      // Navigate to login
    }
    return Promise.reject(error);
  }
);
```

## Step 7: Create Type Definitions

Create `src/types/index.ts`:

```typescript
export interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  label: string | null;
  code: string;
  projectId?: string | null;
  startDate?: Date | null;
  expectedEndDate?: Date | null;
  endDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}
```

## Step 8: Create Task Card Component

Create `src/components/TaskCard.tsx`:

```typescript
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

export function TaskCard({ task, onPress }: TaskCardProps) {
  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            {task.code}
          </Text>
          <Chip icon="information" compact>
            {task.status}
          </Chip>
        </View>
        <Text variant="bodyMedium" style={styles.description}>
          {task.title}
        </Text>
        <View style={styles.footer}>
          <Chip icon="flag" compact style={styles.chip}>
            {task.priority}
          </Chip>
          {task.label && (
            <Chip icon="tag" compact style={styles.chip}>
              {task.label}
            </Chip>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontWeight: 'bold',
  },
  description: {
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    marginRight: 4,
  },
});
```

## Step 9: Create Tasks Screen

Create `src/screens/TasksScreen.tsx`:

```typescript
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text, FAB } from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import { TaskCard } from '../components/TaskCard';
import { apiClient } from '../api/client';
import type { Task } from '../types';

export function TasksScreen() {
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const response = await apiClient.get<Task[]>('/api/tasks');
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskCard task={item} />}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text>No tasks found</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          // TODO: Navigate to add task screen
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingVertical: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
```

## Step 10: Setup App.tsx

Update `App.tsx`:

```typescript
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, DefaultTheme, MD3DarkTheme } from 'react-native-paper';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useColorScheme } from 'react-native';
import { TasksScreen } from './src/screens/TasksScreen';

const queryClient = new QueryClient();

export default function App() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? MD3DarkTheme : DefaultTheme;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={theme}>
          <TasksScreen />
        </PaperProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
```

## Step 11: Update TypeScript Configuration

Create/update `tsconfig.json`:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Step 12: Run Your App

```powershell
npx expo start
```

Scan the QR code with Expo Go app.

## Step 13: Backend CORS Configuration

Make sure your Fastify server accepts requests from your mobile device. Update your server CORS config:

```typescript
fastify.register(fastifyCors, {
  origin: true, // This will reflect the request origin
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
});
```

## Step 14: Testing

1. Make sure your Fastify server is running
2. Start the Expo app: `npx expo start`
3. Open in Expo Go
4. You should see the tasks list fetched from your backend

## Optional: Add Authentication

If you want to add Google Sign-In (better-auth):

```powershell
npm install @better-auth/expo-client
```

Create `src/utils/auth.ts`:

```typescript
import { createAuthClient } from '@better-auth/expo-client';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000';

export const authClient = createAuthClient({
  baseURL: API_URL,
});
```

## Troubleshooting

### Cannot connect to backend
- Make sure you're using your computer's local IP address, not `localhost`
- Ensure your phone and computer are on the same network
- Check if your firewall is blocking port 3000

### CORS errors
- Verify CORS is configured to accept all origins: `origin: true`
- Add `ngrok-skip-browser-warning` to allowed headers

### TypeScript errors
- Run `npm install --save-dev @types/react @types/react-native`
- Restart TypeScript server in VS Code

## Next Steps

1. Add authentication screen
2. Implement create/edit/delete task functionality
3. Add navigation with React Navigation
4. Implement offline support with React Query persistence
5. Add push notifications

Your standalone app is now completely independent from the turborepo and can be developed/deployed separately!
