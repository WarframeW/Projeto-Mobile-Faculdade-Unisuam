// app/LoginScreen.tsx
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../firebase/config";
import { useAuth } from "../../hooks/useAuth";
import { AuthService } from "../../services/authService";

interface UserData {
  nome: string;
  email: string;
  dataCriacao: string;
}

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  // Se o usuário já estiver logado, carrega os dados do perfil
  useEffect(() => {
    if (user && !authLoading) {
      loadUserProfile();
    }
  }, [user, authLoading]);

  const loadUserProfile = async () => {
    setProfileLoading(true);
    try {
      if (user) {
        const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData);
        } else {
          setUserData({
            nome: user.displayName || 'Usuário',
            email: user.email || 'Não informado',
            dataCriacao: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      console.log('Erro ao carregar dados:', error);
    } finally {
      setProfileLoading(false);
    }
  };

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
        
        // Recarrega a página para mostrar o perfil
        setTimeout(() => {
          router.replace("/LoginScreen");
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

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Alert.alert('Sucesso', 'Logout realizado!');
      // Recarrega a página para mostrar o login
      router.replace("/LoginScreen");
    } catch (error) {
      Alert.alert('Erro', 'Falha ao fazer logout');
    }
  };

  // SE O USUÁRIO ESTIVER LOGADO, MOSTRA O PERFIL
  if (user && !authLoading) {
    return (
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>👤 Meu Perfil</Text>
        
        {userData && !profileLoading ? (
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userData.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
              </Text>
            </View>
            
            <View style={styles.userInfo}>
              <Text style={styles.label}>Nome:</Text>
              <Text style={styles.value}>{userData.nome}</Text>
              
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{userData.email}</Text>
              
              <Text style={styles.label}>Membro desde:</Text>
              <Text style={styles.value}>
                {new Date(userData.dataCriacao).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.loadingText}>Carregando perfil...</Text>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>🚪 Sair da Conta</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.weatherButton} 
          onPress={() => router.push("/(tabs)")}
        >
          <Text style={styles.weatherButtonText}>⛅ Ver Previsão do Tempo</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // SE O USUÁRIO NÃO ESTIVER LOGADO, MOSTRA O LOGIN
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
  scrollContainer: {
    flexGrow: 1,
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
  profileCard: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 15,
    alignItems: "center",
    elevation: 3,
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#0077FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  userInfo: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    color: "#001D3D",
    fontWeight: "600",
    marginBottom: 5,
  },
  logoutButton: {
    backgroundColor: "#FF6B6B",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  weatherButton: {
    backgroundColor: "#0077FF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  weatherButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },
});