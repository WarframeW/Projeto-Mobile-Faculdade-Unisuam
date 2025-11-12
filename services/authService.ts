// services/authService.ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

export const AuthService = {
  async cadastrarUsuario(email: string, password: string, nome: string) {
    try {
      console.log('📝 Tentando cadastrar:', email);
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Atualizar perfil com nome
      await updateProfile(user, {
        displayName: nome
      });

      // Salvar dados no Firestore
      await setDoc(doc(db, 'usuarios', user.uid), {
        nome: nome,
        email: email,
        dataCriacao: new Date().toISOString()
      });

      console.log('✅ Usuário criado com sucesso!');
      return { success: true, user: user };

    } catch (error: any) {
      console.log('❌ Erro no cadastro:', error.code);
      
      let errorMessage = 'Erro ao criar conta. Tente novamente.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este e-mail já está cadastrado!';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Senha muito fraca (mínimo 6 caracteres)';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'E-mail inválido';
      }
      
      return { success: false, error: errorMessage };
    }
  },

  async loginUsuario(email: string, password: string) {
    try {
      console.log('🔐 Tentando login:', email);
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      console.log('✅ Login realizado!');
      return { success: true, user: user };

    } catch (error: any) {
      console.log('❌ Erro no login:', error.code);
      
      let errorMessage = 'Erro ao fazer login';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Usuário não encontrado!';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Senha incorreta!';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'E-mail inválido';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Credenciais inválidas!';
      }
      
      return { success: false, error: errorMessage };
    }
  },

  async getUserData(uid: string) {
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      console.log('Erro ao buscar dados do usuário:', error);
      return null;
    }
  }
};