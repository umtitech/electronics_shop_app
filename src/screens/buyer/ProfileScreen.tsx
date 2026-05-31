import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Switch, Alert, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BuyerProfileStackParamList } from '../../navigation/types';

interface ProfileScreenProps {
  navigation: NativeStackNavigationProp<BuyerProfileStackParamList, 'Profile'>;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const toggleTheme = useAuthStore((state) => state.toggleTheme);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleSaveProfile = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Error', 'Please fill all required profile fields.');
      return;
    }
    updateProfile({ name, email, phone });
    setIsEditing(false);
    Alert.alert('Success', 'Profile updated successfully.');
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out from Ayan Electronics?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          logout();
          // Navigation is handled dynamically in AppNavigator since it listens to token/auth changes
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* User Card */}
        <Card style={styles.profileCard}>
          <View style={styles.userSummaryRow}>
            <Image source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }} style={styles.avatar as any} />
            <View style={styles.userMeta}>
              <Text style={[styles.userNameText, { color: theme.text }]}>{user?.name}</Text>
              <Text style={[styles.userRoleText, { color: theme.primary }]}>
                Verified Account - {user?.role.toUpperCase()}
              </Text>
            </View>
          </View>
        </Card>

        {/* Profile info fields / Editor */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Profile Details</Text>
        <Card style={styles.infoCard}>
          {isEditing ? (
            <View>
              <Input label="Full Name" value={name} onChangeText={setName} iconName="user" />
              <Input label="Email Address" value={email} onChangeText={setEmail} iconName="mail" keyboardType="email-address" />
              <Input label="Phone Number" value={phone} onChangeText={setPhone} iconName="phone" keyboardType="phone-pad" />
              <View style={styles.editorRow}>
                <Button title="Cancel" onPress={() => setIsEditing(false)} variant="outline" style={styles.editorBtn} />
                <Button title="Save" onPress={handleSaveProfile} variant="gradient" style={styles.editorBtn} />
              </View>
            </View>
          ) : (
            <View style={styles.detailsList}>
              <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
                <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Full Name</Text>
                <Text style={[styles.detailVal, { color: theme.text }]}>{user?.name}</Text>
              </View>
              <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
                <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Email</Text>
                <Text style={[styles.detailVal, { color: theme.text }]}>{user?.email}</Text>
              </View>
              <View style={[styles.detailRow, { borderBottomColor: theme.border }]}>
                <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Phone</Text>
                <Text style={[styles.detailVal, { color: theme.text }]}>{user?.phone}</Text>
              </View>
              <Button
                title="Edit Profile"
                onPress={() => {
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                  setPhone(user?.phone || '');
                  setIsEditing(true);
                }}
                variant="outline"
                style={styles.editBtn}
                icon={<Icon name="edit-2" size={14} color={theme.primary} />}
              />
            </View>
          )}
        </Card>

        {/* Preferences / Toggles */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>App Settings</Text>
        <Card style={styles.settingsCard}>
          <View style={styles.settingToggleRow}>
            <View style={styles.settingLabelGroup}>
              <Icon name={isDarkMode ? 'moon' : 'sun'} size={20} color={theme.text} />
              <Text style={[styles.settingLabelText, { color: theme.text }]}>Dark Mode Support</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: theme.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        </Card>

        {/* Actions List */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Quick Links</Text>
        <Card style={styles.actionsCard}>
          <TouchableOpacity
            style={[styles.actionLinkRow, { borderBottomColor: theme.border }]}
            onPress={() => navigation.navigate('MyOrders')}
          >
            <View style={styles.actionLinkLabelGroup}>
              <Icon name="package" size={18} color={theme.text} />
              <Text style={[styles.actionLinkText, { color: theme.text }]}>Order Tracking History</Text>
            </View>
            <Icon name="chevron-right" size={18} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionLinkRow}
            onPress={() => navigation.navigate('ChatSupport')}
          >
            <View style={styles.actionLinkLabelGroup}>
              <Icon name="message-square" size={18} color={theme.text} />
              <Text style={[styles.actionLinkText, { color: theme.text }]}>Chat with Support Desk</Text>
            </View>
            <Icon name="chevron-right" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        </Card>

        {/* Sign Out */}
        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="danger"
          style={styles.signOutBtn}
          icon={<Icon name="log-out" size={16} color="#FFFFFF" />}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  profileCard: {
    marginBottom: 20,
  },
  userSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  userMeta: {
    marginLeft: 16,
  },
  userNameText: {
    fontSize: 18,
    fontWeight: '800',
  },
  userRoleText: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 12,
  },
  infoCard: {
    padding: 16,
  },
  detailsList: {
    gap: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  editBtn: {
    marginTop: 8,
    height: 40,
  },
  editorRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  editorBtn: {
    flex: 1,
    height: 44,
  },
  settingsCard: {
    padding: 16,
  },
  settingToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionsCard: {
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  actionLinkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  actionLinkLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionLinkText: {
    fontSize: 14,
    fontWeight: '600',
  },
  signOutBtn: {
    marginTop: 30,
    height: 48,
  },
});

export default ProfileScreen;
