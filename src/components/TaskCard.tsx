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
