import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore, UserRole } from '../../store/authStore';
import { authService } from '../../services/authService';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList, RootStackParamList } from '../../navigation/types';
import { CompositeNavigationProp } from '@react-navigation/native';

interface LoginScreenProps {
  navigation: CompositeNavigationProp<
    NativeStackNavigationProp<AuthStackParamList, 'Login'>,
    NativeStackNavigationProp<RootStackParamList>
  >;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const loginStore = useAuthStore((state) => state.login);

  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('buyer');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = 'Email or phone number is required';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      // Connect to axios service first
      const credentials = await authService.login(emailOrPhone, role);
      
      // Update local store state with returned mock user/token
      const success = await loginStore(emailOrPhone, role);
      
      setLoading(false);
      if (success) {
        if (role === 'admin') {
          navigation.replace('AdminApp', { screen: 'Dashboard' });
        } else {
          navigation.replace('BuyerApp', { screen: 'HomeTab' });
        }
      } else {
        Alert.alert('Error', 'Invalid login credentials.');
      }
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Error', err.message || 'Login failed.');
    }
  };

  const autofill = (userRole: UserRole) => {
    setRole(userRole);
    if (userRole === 'buyer') {
      setEmailOrPhone('buyer@ayan.com');
      setPassword('password123');
    } else {
      setEmailOrPhone('admin@ayan.com');
      setPassword('password123');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Welcome Back</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Sign in to access your electronics account
        </Text>
      </View>

      {/* Role Selection Tabs */}
      <View style={[styles.roleContainer, { backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9' }]}>
        <TouchableOpacity
          style={[
            styles.roleTab,
            role === 'buyer' && { backgroundColor: theme.primary },
          ]}
          onPress={() => autofill('buyer')}
        >
          <Icon name="user" size={16} color={role === 'buyer' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.roleText, { color: role === 'buyer' ? '#FFFFFF' : theme.textSecondary }]}>
            Buyer / Customer
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.roleTab,
            role === 'admin' && { backgroundColor: theme.primary },
          ]}
          onPress={() => autofill('admin')}
        >
          <Icon name="shield" size={16} color={role === 'admin' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.roleText, { color: role === 'admin' ? '#FFFFFF' : theme.textSecondary }]}>
            Admin / Seller
          </Text>
        </TouchableOpacity>
      </View>

      {/* Input Fields */}
      <View style={styles.form}>
        <Input
          label="Email or Phone Number"
          placeholder="Enter email or phone"
          value={emailOrPhone}
          onChangeText={setEmailOrPhone}
          iconName={emailOrPhone.includes('@') ? 'mail' : 'phone'}
          error={errors.emailOrPhone}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          iconName="lock"
          isPassword
          error={errors.password}
          autoCapitalize="none"
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('ForgotPassword')}
          style={styles.forgotBtn}
        >
          <Text style={[styles.forgotText, { color: theme.primary }]}>
            Forgot Password?
          </Text>
        </TouchableOpacity>

        <Button
          title="Login"
          onPress={handleLogin}
          variant="gradient"
          loading={loading}
          style={styles.loginBtn}
        />
      </View>

      {/* Helper development auto login */}
      <View style={[styles.helperBox, { borderColor: theme.border }]}>
        <Text style={[styles.helperTitle, { color: theme.text }]}>Developer Fast Login (Autofill)</Text>
        <View style={styles.helperRow}>
          <TouchableOpacity onPress={() => autofill('buyer')} style={[styles.helperBadge, { backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0' }]}>
            <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Buyer Account</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => autofill('admin')} style={[styles.helperBadge, { backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0' }]}>
            <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Admin Account</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Don't have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={[styles.signUpLink, { color: theme.primary }]}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  roleContainer: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    padding: 4,
    marginBottom: 24,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  form: {
    width: '100%',
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loginBtn: {
    width: '100%',
    marginBottom: 20,
  },
  helperBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    marginBottom: 30,
    alignItems: 'center',
  },
  helperTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  helperRow: {
    flexDirection: 'row',
    gap: 8,
  },
  helperBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 15,
  },
  signUpLink: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default LoginScreen;
