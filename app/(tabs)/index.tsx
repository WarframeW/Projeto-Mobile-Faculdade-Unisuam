import axios from "axios";
import React, { useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";

interface Weather {
  name: string;
  main: { temp: number };
  weather: { description: string }[];
}

interface ForecastItem {
  dt_txt: string;
  main: { temp: number };
  weather: { description: string }[];
}

export default function HomeScreen() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);

  const apiKey = "e3f460c76ea43623ed5822301f519899";

  const handleSearch = async () => {
    try {
      const resWeather = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=pt_br`
      );
      const resForecast = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=pt_br`
      );

      setWeather(resWeather.data);
      setForecast(resForecast.data.list.slice(0, 5 * 8));
    } catch {
      alert("Cidade não encontrada!");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⛅ Previsão do Tempo</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite a cidade"
        value={city}
        onChangeText={setCity}
        placeholderTextColor="#A4A4A4"
      />

      <View style={styles.buttonContainer}>
        <Button title="Buscar" onPress={handleSearch} color="#0077FF" />
      </View>

      {weather && (
        <View style={styles.weatherBox}>
          <Text style={styles.city}>{weather.name}</Text>
          <Text style={styles.temp}>{Math.round(weather.main.temp)}°C</Text>
          <Text style={styles.description}>{weather.weather[0].description}</Text>
        </View>
      )}

      {forecast.length > 0 && (
        <>
          <Text style={styles.subtitle}>📅 Próximos dias:</Text>
          <FlatList
            data={forecast.filter((_, i) => i % 8 === 0)}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <View style={styles.forecastItem}>
                <Text style={styles.forecastText}>
                  {new Date(item.dt_txt).toLocaleDateString("pt-BR")}
                </Text>
                <Text style={styles.forecastTemp}>
                  {Math.round(item.main.temp)}°C
                </Text>
                <Text style={styles.forecastDesc}>
                  {item.weather[0].description}
                </Text>
              </View>
            )}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    padding: 20,
    backgroundColor: "#EAF4FF"
  },
  title: { 
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
    color: "#003566"
  },
  subtitle: { 
    fontSize: 20,
    marginTop: 25,
    marginBottom: 10,
    fontWeight: "bold",
    color: "#003566"
  },
  input: {
    borderWidth: 2,
    borderColor: "#0077FF",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
    marginBottom: 10
  },
  buttonContainer: {
    marginVertical: 10,
    borderRadius: 10,
    overflow: "hidden",
  },
  weatherBox: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    elevation: 3
  },
  city: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#001D3D"
  },
  temp: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#0077FF",
    marginVertical: 5
  },
  description: {
    fontSize: 18,
    color: "#003566"
  },
  forecastItem: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2
  },
  forecastText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#001D3D"
  },
  forecastTemp: {
    fontSize: 18,
    marginTop: 5,
    fontWeight: "600",
    color: "#0077FF"
  },
  forecastDesc: {
    fontSize: 14,
    color: "#003566",
    marginTop: 4
  }
});
