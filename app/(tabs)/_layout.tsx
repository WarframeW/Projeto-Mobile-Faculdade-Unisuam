// app/(tabs)/_layout.tsx
import { AntDesign, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useAuth } from "../../hooks/useAuth";

export default function TabLayout() {
  const { user } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarInactiveTintColor: "#8E8E93",
        tabBarActiveTintColor: "#007AFF",
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Clima",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconContainer}>
              <MaterialCommunityIcons
                name={focused ? "weather-sunny" : "weather-partly-cloudy"}
                size={24}
                color={color}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="LoginScreen"
        options={{
          title: user ? "Perfil" : "Login",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabIconContainer}>
              {user ? (
                <MaterialIcons
                  name={focused ? "person" : "person-outline"}
                  size={24}
                  color={color}
                />
              ) : (
                <AntDesign
                  name={focused ? "login" : "user"}
                  size={24}
                  color={color}
                />
              )}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#FFFFFF",
    height: Platform.OS === 'android' ? 65 : 60,
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
    paddingBottom: Platform.OS === 'android' ? 15 : 5,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  tabIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 24,
    width: '100%',
  },
});