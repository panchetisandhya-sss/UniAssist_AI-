import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';

interface NotificationItemProps {
  title: string;
  description?: string;
  isImportant?: boolean;
}

export default function NotificationItem({ title, description, isImportant = false }: NotificationItemProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.iconWrapper, isImportant && styles.importantIcon]}>
        <Text style={styles.icon}>🔔</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme.background,
    borderRadius: 10,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  importantIcon: {
    backgroundColor: '#ff6b6b', // red for important
  },
  icon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  description: {
    fontSize: 13,
    color: theme.muted,
    marginTop: 2,
  },
});
