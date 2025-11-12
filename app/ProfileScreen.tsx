// app/ProfileScreen.tsx
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebase/config';
import { useAuth } from '../hooks/useAuth';

interface UserData {
  nome: string;
  email: string;
  dataCriacao: string;
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) {
      console.log('⏳ Auth ainda carregando...');
      return;
    }

    if (!user) {
      console.log('❌ Usuário não logado, redirecionando para login...');
      if (!redirecting) {
        setRedirecting(true);
        setTimeout(() => {
          router.replace('/LoginScreen');
        }, 1000);
      }
      return;
    }

    console.log('✅ Usuário logado detectado:', user.email);
    loadUserData();
  }, [user, authLoading]);

  const loadUserData = async () => {
    try {
      if (user) {
        console.log('📦 Carregando dados do usuário:', user.uid);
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
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Alert.alert('Sucesso', 'Logout realizado!');
      // Redirecionar para a página principal após logout
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert('Erro', 'Falha ao fazer logout');
    }
  };

  if (authLoading || loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Carregando perfil...</Text>
      </View>
    );
  }

  if (redirecting) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Redirecionando para login...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>👤 Meu Perfil Completo</Text>
      
      {userData && (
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

            <Text style={styles.label}>ID do usuário:</Text>
            <Text style={styles.smallValue}>{user?.uid}</Text>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>🚪 Sair da Conta</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.weatherButton} 
        onPress={() => router.replace('/(tabs)')}
      >
        <Text style={styles.weatherButtonText}>⛅ Ver Previsão do Tempo</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>↩ Voltar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#EAF4FF'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#003566'
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    marginBottom: 20
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0077FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold'
  },
  userInfo: {
    width: '100%'
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginTop: 10
  },
  value: {
    fontSize: 16,
    color: '#001D3D',
    fontWeight: '600',
    marginBottom: 5
  },
  smallValue: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5
  },
  logoutButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  weatherButton: {
    backgroundColor: '#0077FF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10
  },
  weatherButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  backButton: {
    backgroundColor: '#95A5A6',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  }
}); 