import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore, UserRole } from '../../store/authStore';
import { authService } from '../../services/authService';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

interface RegisterScreenProps {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'>;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const registerStore = useAuthStore((state) => state.register);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('buyer');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (phone.length < 10) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      // Connect to axios service first
      await authService.register(name, email, phone, role);
      
      // Update local store state with the registered user
      const success = await registerStore(name, email, phone, role);
      
      setLoading(false);
      if (success) {
        Alert.alert(
          'Registration Successful',
          'Your account has been created. Please login to continue.',
          [{ text: 'Login Now', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Error', err.message || 'Registration failed.');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Register to shop or manage devices at Ayan
        </Text>
      </View>

      {/* Role Selector Tabs */}
      <View style={[styles.roleContainer, { backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9' }]}>
        <TouchableOpacity
          style={[
            styles.roleTab,
            role === 'buyer' && { backgroundColor: theme.primary },
          ]}
          onPress={() => setRole('buyer')}
        >
          <Icon name="user" size={16} color={role === 'buyer' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.roleText, { color: role === 'buyer' ? '#FFFFFF' : theme.textSecondary }]}>
            Buyer
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.roleTab,
            role === 'admin' && { backgroundColor: theme.primary },
          ]}
          onPress={() => setRole('admin')}
        >
          <Icon name="shield" size={16} color={role === 'admin' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.roleText, { color: role === 'admin' ? '#FFFFFF' : theme.textSecondary }]}>
            Admin
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Input
          label="Full Name"
          placeholder="Enter full name"
          value={name}
          onChangeText={setName}
          iconName="user"
          error={errors.name}
          autoCapitalize="words"
        />

        <Input
          label="Email Address"
          placeholder="Enter email address"
          value={email}
          onChangeText={setEmail}
          iconName="mail"
          error={errors.email}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Phone Number"
          placeholder="Enter phone number"
          value={phone}
          onChangeText={setPhone}
          iconName="phone"
          error={errors.phone}
          keyboardType="phone-pad"
        />

        <Input
          label="Password"
          placeholder="Create a strong password"
          value={password}
          onChangeText={setPassword}
          iconName="lock"
          isPassword
          error={errors.password}
          autoCapitalize="none"
        />

        <Button
          title="Create Account"
          onPress={handleRegister}
          variant="gradient"
          loading={loading}
          style={styles.registerBtn}
        />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Already have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.loginLink, { color: theme.primary }]}>Login</Text>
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
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  roleContainer: {
    flexDirection: 'row',
    height: 44,
    borderRadius: 22,
    padding: 3,
    marginBottom: 20,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 19,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  form: {
    width: '100%',
  },
  registerBtn: {
    width: '100%',
    marginTop: 10,
    marginBottom: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 15,
  },
  loginLink: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default RegisterScreen;
