// app/RegisterScreen.tsx
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AuthService } from ".././services/authService";

export default function RegisterScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = async () => {
    const emailTrimmed = email.trim();
    const passwordTrimmed = password.trim();
    const confirmPasswordTrimmed = confirmPassword.trim();
    const nomeTrimmed = nome.trim();

    // Validações
    if (!nomeTrimmed) {
      Alert.alert("Erro", "Preencha seu nome.");
      return;
    }

    if (!emailTrimmed) {
      Alert.alert("Erro", "Preencha o e-mail.");
      return;
    }

    if (!passwordTrimmed) {
      Alert.alert("Erro", "Preencha a senha.");
      return;
    }

    if (!confirmPasswordTrimmed) {
      Alert.alert("Erro", "Confirme sua senha.");
      return;
    }

    if (!validateEmail(emailTrimmed)) {
      Alert.alert("Erro", "E-mail inválido. Use um formato como: exemplo@dominio.com");
      return;
    }

    if (passwordTrimmed.length < 6) {
      Alert.alert("Erro", "Senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (passwordTrimmed !== confirmPasswordTrimmed) {
      Alert.alert("Erro", "As senhas não coincidem!");
      return;
    }

    setCarregando(true);

    try {
      console.log('🔄 Iniciando cadastro...');
      const resultado = await AuthService.cadastrarUsuario(
        emailTrimmed,
        passwordTrimmed,
        nomeTrimmed
      );

      console.log('📋 Resultado do cadastro:', resultado);

      if (resultado.success) {
        Alert.alert("Sucesso", "Conta criada com sucesso!");

        // Limpar campos
        setNome("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");

        // Redirecionar para a tela de LOGIN
        router.replace("/LoginScreen");
      } else {
        Alert.alert("Erro no cadastro", resultado.error || "Erro desconhecido");
      }
    } catch (error: any) {
      console.log('💥 ERRO GERAL:', error);
      Alert.alert("Erro", `Erro inesperado: ${error.message}`);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.container}>
        <Text style={styles.title}>Criar Conta</Text>

        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          placeholderTextColor="#999"
          value={nome}
          onChangeText={setNome}
        />

        <TextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        <TextInput
          style={styles.input}
          placeholder="Confirmar senha"
          placeholderTextColor="#999"
          secureTextEntry
          autoCapitalize="none"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity
          style={[styles.button, carregando && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={carregando}
        >
          <Text style={styles.buttonText}>
            {carregando ? "Cadastrando..." : "Cadastrar"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.loginLink} 
          onPress={() => router.push("/LoginScreen")}
        >
          <Text style={styles.loginText}>
            Já tem uma conta? <Text style={styles.loginLinkText}>Fazer login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </>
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
  input: {
    borderWidth: 1,
    borderColor: "#dcdde1",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  loginLink: {
    marginTop: 20,
    alignItems: "center",
  },
  loginText: {
    color: "#636e72",
    fontWeight: "500",
  },
  loginLinkText: {
    color: "#0984e3",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});