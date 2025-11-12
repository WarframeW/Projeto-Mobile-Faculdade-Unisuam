import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { View } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: "#1E1E2F",
          height: 75,
          borderTopWidth: 0,
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          position: "absolute",
          paddingBottom: 12,
          paddingTop: 10,
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.3,
          shadowOffset: { width: 0, height: -5 },
          shadowRadius: 10,
        },
        tabBarInactiveTintColor: "#6E6E80",
        tabBarActiveTintColor: "#00E0FF",
      }}
    >
      {/* PÁGINA PRINCIPAL - CLIMA */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Clima",
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                backgroundColor: focused ? "#2A2A3D" : "transparent",
                padding: 12,
                borderRadius: 15,
              }}
            >
              <MaterialCommunityIcons
                name="weather-sunny"
                size={30}
                color={color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}