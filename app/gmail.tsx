import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Page } from '../components/ui';
import NotificationItem from '../components/NotificationItem';

// Static mock notifications for Gmail
const notifications = [
  { id: 'nptel', message: 'NPTEL GATE results released', isImportant: true },
  { id: 'scholarship', message: 'Scholarship pending students list', isImportant: true },
  { id: 'supabase', message: 'Supabase connected by this email', isImportant: true },
];

export default function GmailScreen() {
  return (
    <Page>
      <View style={styles.header}>
        <Text style={styles.title}>Gmail – Important Mails</Text>
      </View>
      <ScrollView style={styles.list}>
        {notifications.map((n) => (
          <NotificationItem
            key={n.id}
            title={n.message}
            isImportant={n.isImportant}
          />
        ))}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  list: {
    flex: 1,
    paddingHorizontal: 12,
    marginTop: 8,
  },
});
