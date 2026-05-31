import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Image, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { useAuthStore, User, UserRole } from '../../store/authStore';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Badge } from '../../components/Badge';

export const UserManagementScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const { registeredUsers, updateProfile } = useAuthStore();
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState<User[]>([]);

  useEffect(() => {
    if (search.trim()) {
      const q = search.toLowerCase();
      setFiltered(
        registeredUsers.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.includes(q)
        )
      );
    } else {
      setFiltered(registeredUsers);
    }
  }, [search, registeredUsers]);

  const handleRoleToggle = (userItem: User) => {
    const nextRole: UserRole = userItem.role === 'admin' ? 'buyer' : 'admin';
    Alert.alert(
      'Modify Account Role',
      `Are you sure you want to change "${userItem.name}"'s role to ${nextRole.toUpperCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update Role',
          onPress: () => {
            // Under normal circumstances, this goes to backend.
            // Locally we can find the user in registeredUsers and update them.
            // Since useAuthStore has updateProfile, let's update profile logic.
            // Wait, updateProfile updates current logged-in user in the store.
            // We can write a quick custom action or let the store handle it.
            // Let's modify the registeredUsers list directly via Zustand custom store trigger if it's there.
            // In our authStore.ts, updateProfile actually maps the registeredUsers list!
            // Let's verify: yes, updateProfile updates the matching id in registeredUsers list!
            // Let's call updateProfile but we must update it safely since it uses current user if not specified.
            // Ah! In authStore.ts, updateProfile was:
            // updateProfile: (updatedUser) => { set((state) => { ... const updatedList = state.registeredUsers.map((u) => u.id === state.user?.id ? newUser : u); ... }) }
            // Wait, that updates the currently logged in user!
            // To update any user's role on the admin panel, we can update registeredUsers directly.
            // Let's check how we can do it. Since authStore is a zustand store, we can use useAuthStore.setState() directly!
            // That is a highly powerful and valid Zustand feature: useAuthStore.setState(state => ...) !
            const updatedUsers = registeredUsers.map((u) =>
              u.id === userItem.id ? { ...u, role: nextRole } : u
            );
            useAuthStore.setState({ registeredUsers: updatedUsers });
            Alert.alert('Role Updated', `${userItem.name} is now an ${nextRole.toUpperCase()}.`);
          }
        }
      ]
    );
  };

  const renderUserCard = ({ item }: { item: User }) => {
    return (
      <Card style={styles.userCard}>
        <View style={styles.cardContent}>
          <Image
            source={{ uri: item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }}
            style={styles.avatar}
          />
          <View style={styles.metaContainer}>
            <Text style={[styles.userName, { color: theme.text }]}>{item.name}</Text>
            <Text style={[styles.userInfoText, { color: theme.textSecondary }]}>
              {item.email}
            </Text>
            <Text style={[styles.userInfoText, { color: theme.textSecondary }]}>
              {item.phone}
            </Text>
          </View>

          <TouchableOpacity onPress={() => handleRoleToggle(item)}>
            <Badge label={item.role} variant={item.role === 'admin' ? 'danger' : 'success'} style={styles.roleBadge} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (navigation.getParent() as any)?.openDrawer()}
          style={[styles.menuBtn, { borderColor: theme.border }]}
        >
          <Icon name="menu" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Accounts Registry</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Input */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: isDarkMode ? '#151C2C' : '#FFFFFF', borderColor: theme.border }]}>
          <Icon name="search" size={18} color={theme.textSecondary} style={styles.searchIcon} />
          <TextInput
            placeholder="Search accounts name, email, phone..."
            placeholderTextColor={theme.textSecondary}
            style={[styles.searchInput, { color: theme.text }]}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="users" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No users registered matching filter parameters.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  userCard: {
    marginBottom: 12,
    padding: 12,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  metaContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
  },
  userInfoText: {
    fontSize: 11,
    marginTop: 2,
  },
  roleBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },
});

export default UserManagementScreen;
