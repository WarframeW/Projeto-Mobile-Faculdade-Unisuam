// app/LoginScreen.tsx
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import { AuthService } from "../../services/authService";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert("Erro", "Preencha todos os campos!");
      return;
    }

    setCarregando(true);

    try {
      const resultado = await AuthService.loginUsuario(email, senha);
      
      if (resultado.success) {
        Alert.alert("Sucesso", "Login realizado com sucesso!");
        
        console.log("✅ Login bem-sucedido, navegando para ProfileScreen...");
        
        // Navegação com tempo para o Firebase atualizar
        setTimeout(() => {
          router.replace("/ProfileScreen");
        }, 1000);
        
      } else {
        Alert.alert("Erro", resultado.error);
      }
    } catch (error) {
      Alert.alert("Erro", "Erro inesperado. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>Entrar</ThemedText>

      <ThemedView style={styles.inputContainer}>
        <MaterialIcons name="email" size={22} color="#00E0FF" />
        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </ThemedView>

      <ThemedView style={styles.inputContainer}>
        <MaterialIcons name="lock" size={22} color="#00E0FF" />
        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          placeholderTextColor="#888"
          secureTextEntry
          autoCapitalize="none"
          value={senha}
          onChangeText={setSenha}
        />
      </ThemedView>

      <TouchableOpacity 
        style={[styles.button, carregando && styles.buttonDisabled]} 
        onPress={handleLogin}
        disabled={carregando}
      >
        <Text style={styles.buttonText}>
          {carregando ? "Carregando..." : "Acessar"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/RegisterScreen")}>
        <Text style={styles.signUpText}>Criar conta</Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f5f6fa",
  },
  title: {
    fontSize: 28,
    textAlign: "center",
    marginBottom: 40,
    fontWeight: "bold",
    color: "#2f3640",
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: "#dcdde1",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#2f3640",
    marginLeft: 10,
    paddingVertical: 12,
  },
  button: {
    backgroundColor: "#0984e3",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonDisabled: {
    backgroundColor: "#b2bec3",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    fontWeight: "600",
  },
  signUpText: {
    marginTop: 20,
    textAlign: "center",
    color: "#636e72",
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});