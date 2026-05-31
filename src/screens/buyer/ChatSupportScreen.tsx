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

export const ChatSupportScreen: React.FC = () => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHATS[0].messages);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      senderId: user?.id || 'guest',
      senderName: user?.name || 'Customer',
      text: inputText,
      timestamp: new Date().toISOString(),
      isAdmin: false,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    // Trigger auto-reply helper from Admin Support
    setTimeout(() => {
      const supportReply: ChatMessage = {
        id: 'msg_reply_' + Date.now(),
        senderId: 'admin_support',
        senderName: 'Support Agent',
        text: `Thanks for reaching out! We received your request: "${inputText}". An agent will review this and respond shortly.`,
        timestamp: new Date().toISOString(),
        isAdmin: true,
      };
      setMessages((prev) => [...prev, supportReply]);
    }, 1500);
  };

  useEffect(() => {
    // Auto-scroll to bottom when messages load/update
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const renderMessageBubble = ({ item }: { item: ChatMessage }) => {
    const isCurrentUser = !item.isAdmin;

    return (
      <View
        style={[
          styles.bubbleWrapper,
          isCurrentUser ? styles.currentUserWrapper : styles.supportUserWrapper,
        ]}
      >
        {!isCurrentUser && (
          <View style={[styles.avatarBadge, { backgroundColor: theme.primary }]}>
            <Icon name="headphones" size={12} color="#FFFFFF" />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: isCurrentUser
                ? theme.primary
                : isDarkMode
                ? '#1E293B'
                : '#E2E8F0',
              borderBottomRightRadius: isCurrentUser ? 2 : 16,
              borderBottomLeftRadius: isCurrentUser ? 16 : 2,
            },
          ]}
        >
          <Text style={[styles.messageText, { color: isCurrentUser ? '#FFFFFF' : theme.text }]}>
            {item.text}
          </Text>
          <Text
            style={[
              styles.timeText,
              { color: isCurrentUser ? 'rgba(255, 255, 255, 0.7)' : theme.textSecondary },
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
      {/* Header bar */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View style={styles.headerInfo}>
          <View style={[styles.statusIndicator, { backgroundColor: theme.success }]} />
          <View style={{ marginLeft: 10 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Support Live Chat</Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              Ayan Electronics Specialist Online
            </Text>
          </View>
        </View>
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

        {/* Input panel */}
        <View style={[styles.inputContainer, { borderTopColor: theme.border, backgroundColor: theme.card }]}>
          <TextInput
            placeholder="Type your message here..."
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
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1.5,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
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
  currentUserWrapper: {
    alignSelf: 'flex-end',
  },
  supportUserWrapper: {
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

export default ChatSupportScreen;
