import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { MOCK_CHATS, ChatSession } from '../../constants/mockData';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminChatStackParamList } from '../../navigation/types';

interface ChatInboxScreenProps {
  navigation: NativeStackNavigationProp<AdminChatStackParamList, 'ChatInbox'>;
}

export const ChatInboxScreen: React.FC<ChatInboxScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(MOCK_CHATS);

  const renderChatSessionRow = ({ item }: { item: ChatSession }) => {
    return (
      <Card
        style={styles.chatCard}
        onPress={() => {
          // Reset unread count locally when opening thread
          const updated = chatSessions.map((c) => (c.userId === item.userId ? { ...c, unreadCount: 0 } : c));
          setChatSessions(updated);
          navigation.navigate('ChatRoom', { userId: item.userId, userName: item.userName });
        }}
      >
        <View style={styles.cardRow}>
          <Image
            source={{ uri: item.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }}
            style={styles.avatar}
          />
          
          <View style={styles.textDetails}>
            <View style={styles.headerRow}>
              <Text style={[styles.userName, { color: theme.text }]}>{item.userName}</Text>
              <Text style={[styles.timeText, { color: theme.textSecondary }]}>
                {item.lastMessageTime}
              </Text>
            </View>
            
            <View style={styles.messageRow}>
              <Text numberOfLines={1} style={[styles.lastMsg, { color: theme.textSecondary }]}>
                {item.lastMessage}
              </Text>
              {item.unreadCount > 0 && (
                <View style={[styles.unreadBadge, { backgroundColor: theme.primary }]}>
                  <Text style={styles.unreadCountText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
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
        <Text style={[styles.title, { color: theme.text }]}>Support Inbox</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={chatSessions}
        renderItem={renderChatSessionRow}
        keyExtractor={(item) => item.userId}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="message-square" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No customer messages in support inbox.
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
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  chatCard: {
    marginBottom: 12,
    padding: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  textDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 11,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMsg: {
    fontSize: 12,
    flex: 0.9,
  },
  unreadBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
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

export default ChatInboxScreen;
