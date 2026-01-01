import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text, FAB } from 'react-native-paper';
import { useQuery } from '@tanstack/react-query';
import { TaskCard } from '../components/TaskCard';
import { apiClient } from '../api/client';
import type { Task } from '../types';

import { useEffect } from 'react';

export function TasksScreen() {
  useEffect(() => {
    console.log('TasksScreen MOUNTED');
  }, []);

  const { data: tasks, isLoading, error, refetch } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      console.log('Fetching tasks from:', apiClient.defaults.baseURL);
      try {
        const response = await apiClient.get<Task[]>('/api/tasks');
        console.log('Tasks fetched:', response.data?.length);
        return response.data;
      } catch (err) {
        console.error('Fetch error:', err);
        throw err;
      }
    },
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 20 }}>Loading tasks...</Text>
      </View>
    );
  }

  // @ts-ignore
  if (error) {
    return (
      <View style={styles.centered}>
        <Text variant="titleMedium" style={{ color: 'red', marginBottom: 10 }}>Error loading tasks</Text>
        <Text>{(error as Error).message}</Text>
        {/* @ts-ignore */}
        <Text style={{ marginTop: 10, fontSize: 10 }}>API: {apiClient.defaults.baseURL}</Text>
        <FAB
            icon="reload"
            style={[styles.fab, { position: 'relative', marginTop: 20 }]}
            onPress={() => refetch()} 
            label="Retry"
        />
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
