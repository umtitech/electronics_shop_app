import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { MOCK_CHATS, ChatMessage } from '../../constants/mockData';
import { Icon } from '../../components/Icon';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminChatStackParamList } from '../../navigation/types';

interface ChatRoomScreenProps {
  navigation: NativeStackNavigationProp<AdminChatStackParamList, 'ChatRoom'>;
  route: RouteProp<AdminChatStackParamList, 'ChatRoom'>;
}

export const ChatRoomScreen: React.FC<ChatRoomScreenProps> = ({ navigation, route }) => {
  const { userId, userName } = route.params;
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const activeSession = MOCK_CHATS.find((c) => c.userId === userId);
  const [messages, setMessages] = useState<ChatMessage[]>(activeSession ? activeSession.messages : []);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const replyMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      senderId: user?.id || 'admin',
      senderName: user?.name || 'Support Agent',
      text: inputText,
      timestamp: new Date().toISOString(),
      isAdmin: true,
    };

    const updated = [...messages, replyMessage];
    setMessages(updated);
    
    // Locally save back to mock discussions mapping to keep it synced
    if (activeSession) {
      activeSession.messages = updated;
      activeSession.lastMessage = inputText;
      activeSession.lastMessageTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    setInputText('');
  };

  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const renderMessageBubble = ({ item }: { item: ChatMessage }) => {
    const isCurrentAdmin = item.isAdmin;

    return (
      <View
        style={[
          styles.bubbleWrapper,
          isCurrentAdmin ? styles.adminWrapper : styles.customerWrapper,
        ]}
      >
        {!isCurrentAdmin && (
          <View style={[styles.avatarBadge, { backgroundColor: theme.primaryLight }]}>
            <Icon name="user" size={12} color={theme.primary} />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: isCurrentAdmin
                ? theme.primary
                : isDarkMode
                ? '#1E293B'
                : '#E2E8F0',
              borderBottomRightRadius: isCurrentAdmin ? 2 : 16,
              borderBottomLeftRadius: isCurrentAdmin ? 16 : 2,
            },
          ]}
        >
          <Text style={[styles.messageText, { color: isCurrentAdmin ? '#FFFFFF' : theme.text }]}>
            {item.text}
          </Text>
          <Text
            style={[
              styles.timeText,
              { color: isCurrentAdmin ? 'rgba(255, 255, 255, 0.7)' : theme.textSecondary },
            ]}
          >
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { borderColor: theme.border }]}
        >
          <Icon name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>{userName}</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Customer Support Thread</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageBubble}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Input bar */}
        <View style={[styles.inputContainer, { borderTopColor: theme.border, backgroundColor: theme.card }]}>
          <TextInput
            placeholder="Type support reply..."
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSendMessage}
          />
          <TouchableOpacity onPress={handleSendMessage} style={[styles.sendBtn, { backgroundColor: theme.primary }]}>
            <Icon name="send" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 16,
  },
  bubbleWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  adminWrapper: {
    alignSelf: 'flex-end',
  },
  customerWrapper: {
    alignSelf: 'flex-start',
  },
  avatarBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 4,
  },
  bubble: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
    fontWeight: '500',
  },
  inputContainer: {
    borderTopWidth: 1.5,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 14,
    paddingHorizontal: 12,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});

export default ChatRoomScreen;
