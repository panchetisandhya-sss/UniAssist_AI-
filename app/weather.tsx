import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Page, Card } from '../components/ui';

// Mock weather data – in a real app you would call a weather API
const todayWeather = {
  temperature: 28,
  condition: 'Partly Cloudy',
  icon: 'https://openweathermap.org/img/wn/03d@2x.png',
};

const forecast = [
  { day: 'Mon', temperature: 27, icon: '03d' },
  { day: 'Tue', temperature: 30, icon: '01d' },
  { day: 'Wed', temperature: 29, icon: '04d' },
  { day: 'Thu', temperature: 26, icon: '09d' },
  { day: 'Fri', temperature: 28, icon: '02d' },
  { day: 'Sat', temperature: 31, icon: '01d' },
  { day: 'Sun', temperature: 25, icon: '10d' },
];

function iconUrl(code: string) {
  return `https://openweathermap.org/img/wn/${code}@2x.png`;
}

export default function WeatherScreen() {
  return (
    <Page>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Weather</Text>
        <View style={styles.todayContainer}>
          <Image source={{ uri: todayWeather.icon }} style={styles.todayIcon} />
          <Text style={styles.todayTemp}>{todayWeather.temperature}°C</Text>
          <Text style={styles.todayCond}>{todayWeather.condition}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>7‑Day Forecast</Text>
        <ScrollView horizontal contentContainerStyle={styles.forecastList}>
          {forecast.map(item => (
            <Card key={item.day} style={styles.forecastCard}>
              <Text style={styles.forecastDay}>{item.day}</Text>
              <Image source={{ uri: iconUrl(item.icon) }} style={styles.forecastIcon} />
              <Text style={styles.forecastTemp}>{item.temperature}°C</Text>
            </Card>
          ))}
        </ScrollView>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  section: {
    marginVertical: 16,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#222',
  },
  todayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    padding: 12,
    borderRadius: 10,
  },
  todayIcon: {
    width: 64,
    height: 64,
    marginRight: 12,
  },
  todayTemp: {
    fontSize: 32,
    fontWeight: '700',
    color: '#333',
  },
  todayCond: {
    fontSize: 16,
    marginLeft: 12,
    color: '#555',
  },
  forecastList: {
    paddingVertical: 8,
  },
  forecastCard: {
    width: 80,
    alignItems: 'center',
    marginHorizontal: 4,
    padding: 8,
  },
  forecastDay: {
    fontSize: 14,
    fontWeight: '500',
    color: '#222',
  },
  forecastIcon: {
    width: 40,
    height: 40,
    marginVertical: 4,
  },
  forecastTemp: {
    fontSize: 14,
    color: '#333',
  },
});
