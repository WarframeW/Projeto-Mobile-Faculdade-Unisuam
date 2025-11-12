import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../firebase/config";
import { useAuth } from "../../hooks/useAuth";

interface Weather {
  name: string;
  main: { temp: number; feels_like: number; humidity: number };
  weather: { description: string; icon: string }[];
  wind: { speed: number };
}

interface ForecastItem {
  dt_txt: string;
  main: { temp: number; humidity: number };
  weather: { description: string; icon: string }[];
  wind: { speed: number };
}

export default function HomeScreen() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [loadingCity, setLoadingCity] = useState(false);
  const [searchError, setSearchError] = useState("");
  const apiKey = "e3f460c76ea43623ed5822301f519899";
  
  const { user } = useAuth();

  // Buscar cidade favorita do usuário quando ele estiver logado
  useEffect(() => {
    if (user) {
      loadUserCity();
    }
  }, [user]);

  const loadUserCity = async () => {
    if (!user) return;
    
    setLoadingCity(true);
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.cidade) {
          setCity(userData.cidade);
          // Buscar clima automaticamente para a cidade favorita
          handleSearchForCity(userData.cidade);
        }
      }
    } catch (error) {
      console.log('Erro ao carregar cidade do usuário:', error);
    } finally {
      setLoadingCity(false);
    }
  };

  const handleSearchForCity = async (cityName: string) => {
    try {
      setSearchError("");
      const encodedCity = encodeURIComponent(cityName.trim());
      
      const resWeather = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric&lang=pt_br`
      );
      const resForecast = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${apiKey}&units=metric&lang=pt_br`
      );
      
      setWeather(resWeather.data);
      setForecast(resForecast.data.list);
    } catch (error: any) {
      console.log("Erro ao carregar cidade favorita:", error.response?.data || error.message);
      setSearchError("Erro ao carregar cidade favorita");
    }
  };

  const handleSearch = async () => {
    if (!city.trim()) {
      setSearchError("Digite o nome de uma cidade");
      return;
    }
    
    try {
      setSearchError("");
      const encodedCity = encodeURIComponent(city.trim());
      
      const resWeather = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric&lang=pt_br`
      );
      const resForecast = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&appid=${apiKey}&units=metric&lang=pt_br`
      );
      
      setWeather(resWeather.data);
      setForecast(resForecast.data.list);
      Keyboard.dismiss();
    } catch (error: any) {
      console.log("Erro na busca:", error.response?.data || error.message);
      
      if (error.response?.status === 404) {
        setSearchError("Cidade não encontrada. Verifique o nome e tente novamente.");
      } else if (error.response?.status === 401) {
        setSearchError("Erro de autenticação com a API do clima");
      } else {
        setSearchError("Erro ao buscar cidade. Tente novamente.");
      }
    }
  };

  // Agrupar previsões por dia
  const getDailyForecast = () => {
    const daily: Record<string, ForecastItem[]> = {};
    forecast.forEach((item) => {
      const date = new Date(item.dt_txt).toLocaleDateString("pt-BR", {
        weekday: "long",
      });
      if (!daily[date]) daily[date] = [];
      daily[date].push(item);
    });

    return Object.entries(daily)
      .slice(0, 5)
      .map(([day, values]) => {
        const temps = values.map((v) => v.main.temp);
        const min = Math.min(...temps);
        const max = Math.max(...temps);
        const icon = values[0].weather[0].icon;
        return { day, min, max, icon };
      });
  };

  const dailyForecast = getDailyForecast();

  // Função pra escolher ícone mais apropriado
  const getWeatherIcon = (iconCode: string) => {
    const map: Record<string, keyof typeof Ionicons.glyphMap> = {
      "01d": "sunny",
      "01n": "moon",
      "02d": "partly-sunny",
      "02n": "cloudy-night",
      "03d": "cloud-outline",
      "03n": "cloud-outline",
      "04d": "cloud",
      "04n": "cloud",
      "09d": "rainy",
      "09n": "rainy",
      "10d": "rainy-outline",
      "10n": "rainy-outline",
      "11d": "thunderstorm",
      "11n": "thunderstorm",
      "13d": "snow",
      "13n": "snow",
      "50d": "cloud-outline",
      "50n": "cloud-outline",
    };
    return map[iconCode] || "partly-sunny";
  };

  // Função para formatar hora
  const formatHour = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit" });
  };

  return (
    <LinearGradient colors={["#9EC9FF", "#C8E4FF"]} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>☁️ Clima Atual</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#003366" />
          <TextInput
            style={styles.input}
            placeholder={
              loadingCity ? "Carregando sua cidade..." : "Buscar cidade..."
            }
            placeholderTextColor="#6E6E6E"
            value={city}
            onChangeText={(text) => {
              setCity(text);
              setSearchError(""); // Limpa erro quando usuário digitar
            }}
            editable={!loadingCity}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity 
            style={[styles.button, loadingCity && styles.buttonDisabled]} 
            onPress={handleSearch}
            disabled={loadingCity}
          >
            <Ionicons name="arrow-forward" size={22} color="#003366" />
          </TouchableOpacity>
        </View>

        {searchError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="warning-outline" size={20} color="#FF6B6B" />
            <Text style={styles.errorText}>{searchError}</Text>
          </View>
        ) : null}

        {weather && (
          <View style={styles.mainWeather}>
            <Text style={styles.temp}>{Math.round(weather.main.temp)}°</Text>
            <Text style={styles.city}>{weather.name}</Text>
            <Text style={styles.desc}>{weather.weather[0].description}</Text>
            
            <View style={styles.weatherDetails}>
              <View style={styles.detailItem}>
                <Ionicons name="thermometer-outline" size={20} color="#003366" />
                <Text style={styles.detailText}>
                  Sensação {Math.round(weather.main.feels_like)}°
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="water-outline" size={20} color="#003366" />
                <Text style={styles.detailText}>
                  {weather.main.humidity}% umidade
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="speedometer-outline" size={20} color="#003366" />
                <Text style={styles.detailText}>
                  {Math.round(weather.wind.speed * 3.6)} km/h vento
                </Text>
              </View>
            </View>
          </View>
        )}

        {forecast.length > 0 && (
          <>
            <View style={styles.forecastBox}>
              <View style={styles.forecastHeader}>
                <Text style={styles.forecastTitle}>Previsão de hoje</Text>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateText}>
                    {new Date().toLocaleDateString("pt-BR", {
                      day: "numeric",
                      month: "short"
                    })}
                  </Text>
                </View>
              </View>
              
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={forecast.slice(0, 8)}
                keyExtractor={(item) => item.dt_txt}
                renderItem={({ item, index }) => (
                  <View style={[
                    styles.forecastItem,
                    index === 0 && styles.currentForecastItem
                  ]}>
                    <Text style={styles.hour}>
                      {formatHour(item.dt_txt)}
                    </Text>
                    <View style={styles.weatherIconContainer}>
                      <Ionicons
                        name={getWeatherIcon(item.weather[0].icon)}
                        size={32}
                        color="#FFA500"
                      />
                    </View>
                    <Text style={styles.tempMini}>
                      {Math.round(item.main.temp)}°
                    </Text>
                    <View style={styles.weatherDetailsMini}>
                      <View style={styles.miniDetail}>
                        <Ionicons name="water-outline" size={12} color="#003366" />
                        <Text style={styles.miniDetailText}>{item.main.humidity}%</Text>
                      </View>
                      <View style={styles.miniDetail}>
                        <Ionicons name="speedometer-outline" size={12} color="#003366" />
                        <Text style={styles.miniDetailText}>
                          {Math.round(item.wind.speed * 3.6)}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
                contentContainerStyle={styles.forecastList}
              />
            </View>

            <View style={styles.bottomBox}>
              <Text style={styles.bottomTitle}>🌤 Próximos dias</Text>
              <View style={styles.nextDaysList}>
                {dailyForecast.map((day, index) => (
                  <View key={index} style={styles.dayItem}>
                    <Text style={styles.dayText}>
                      {index === 0 ? "Hoje" : day.day.split("-")[0].charAt(0).toUpperCase() + day.day.split("-")[0].slice(1)}
                    </Text>
                    <Ionicons
                      name={getWeatherIcon(day.icon)}
                      size={28}
                      color="#FFA500"
                    />
                    <View style={styles.tempRange}>
                      <Text style={styles.tempMax}>{Math.round(day.max)}°</Text>
                      <Text style={styles.tempMin}>/{Math.round(day.min)}°</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
  },
  header: {
    textAlign: "center",
    fontSize: 24,
    color: "#003366",
    fontWeight: "700",
    marginBottom: 20,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFFAA",
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#003366",
    marginLeft: 10,
  },
  button: {
    padding: 5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FF6B6B20",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    gap: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#FF6B6B",
    flex: 1,
  },
  mainWeather: {
    alignItems: "center",
    backgroundColor: "#FFFFFF55",
    padding: 25,
    borderRadius: 25,
    marginBottom: 25,
  },
  city: {
    fontSize: 22,
    color: "#003366",
    fontWeight: "600",
    marginBottom: 5,
  },
  temp: {
    fontSize: 70,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 5,
  },
  desc: {
    fontSize: 18,
    color: "#003366",
    textTransform: "capitalize",
    marginBottom: 15,
  },
  weatherDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 10,
  },
  detailItem: {
    alignItems: "center",
    flex: 1,
  },
  detailText: {
    fontSize: 12,
    color: "#003366",
    marginTop: 4,
    textAlign: "center",
  },
  forecastBox: {
    backgroundColor: "#FFFFFF55",
    borderRadius: 25,
    padding: 20,
    marginBottom: 15,
  },
  forecastHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  forecastTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
  },
  dateBadge: {
    backgroundColor: "#00336622",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dateText: {
    fontSize: 12,
    color: "#003366",
    fontWeight: "600",
  },
  forecastList: {
    paddingVertical: 5,
  },
  forecastItem: {
    alignItems: "center",
    marginHorizontal: 8,
    backgroundColor: "#FFFFFF33",
    padding: 12,
    borderRadius: 20,
    minWidth: 80,
  },
  currentForecastItem: {
    backgroundColor: "#00336622",
    borderColor: "#003366",
    borderWidth: 1,
  },
  hour: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003366",
    marginBottom: 8,
  },
  weatherIconContainer: {
    marginBottom: 8,
  },
  tempMini: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 6,
  },
  weatherDetailsMini: {
    alignItems: "center",
    gap: 2,
  },
  miniDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  miniDetailText: {
    fontSize: 10,
    color: "#003366",
  },
  bottomBox: {
    backgroundColor: "#FFFFFF66",
    borderRadius: 25,
    padding: 20,
    marginTop: 10,
    marginBottom: 80,
  },
  bottomTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 15,
    textAlign: "center",
  },
  nextDaysList: {
    gap: 12,
  },
  dayItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF33",
    borderRadius: 15,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dayText: {
    fontSize: 16,
    color: "#003366",
    flex: 1,
    fontWeight: "500",
  },
  tempRange: {
    flexDirection: "row",
    alignItems: "center",
  },
  tempMax: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003366",
  },
  tempMin: {
    fontSize: 14,
    color: "#00336699",
    fontWeight: "500",
  },
});