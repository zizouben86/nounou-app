import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import api from '../api/api';
import { getSocket } from '../api/socket';
import { colors } from '../theme/colors';

export default function ChatScreen({ route, navigation }) {
  const { otherUserId, otherUserName } = route.params;
  const { user } = useContext(AuthContext);
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const flatListRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // 1. Charger l'historique
    api.get(`/messages/${otherUserId}`)
      .then(({ data }) => {
        setMessages(data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });

    // 2. Connecter Socket.io
    const initSocket = async () => {
      const socket = await getSocket();
      if (!socket) return;
      socketRef.current = socket;

      // Écouter les nouveaux messages
      socket.on('message:new', (msg) => {
        if (msg.senderId === otherUserId || msg.receiverId === otherUserId) {
          setMessages((prev) => [...prev, msg]);
        }
      });

      // Écouter la confirmation d'envoi
      socket.on('message:sent', (msg) => {
        setMessages((prev) => {
          if (prev.find((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      });

      // Écouter l'indicateur de frappe
      socket.on('typing:start', ({ from }) => {
        if (from === otherUserId) setTyping(true);
      });
      socket.on('typing:stop', ({ from }) => {
        if (from === otherUserId) setTyping(false);
      });
    };

    initSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.off('message:new');
        socketRef.current.off('message:sent');
        socketRef.current.off('typing:start');
        socketRef.current.off('typing:stop');
      }
    };
  }, [otherUserId]);

  useEffect(() => {
    // Scroll vers le bas à chaque nouveau message
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !socketRef.current) return;
    
    socketRef.current.emit('message:send', {
      receiverId: otherUserId,
      content: input.trim(),
    });
    setInput('');
    socketRef.current.emit('typing:stop', { receiverId: otherUserId });
  };

  const handleTyping = (text) => {
    setInput(text);
    if (socketRef.current) {
      if (text.length > 0) {
        socketRef.current.emit('typing:start', { receiverId: otherUserId });
      } else {
        socketRef.current.emit('typing:stop', { receiverId: otherUserId });
      }
    }
  };

  const renderMessage = ({ item }) => {
    const isMe = item.senderId === user.id;
    return (
      <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.theirMessage]}>
        <Text style={[styles.messageText, isMe ? styles.myMessageText : styles.theirMessageText]}>
          {item.content}
        </Text>
        <Text style={styles.timeText}>
          {new Date(item.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

    return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{otherUserName}</Text>
          {typing && <Text style={styles.typingText}>En train d'écrire...</Text>}
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.coral} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucun message. Dites bonjour ! 👋</Text>
            </View>
          }
        />
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Écrivez un message..."
          value={input}
          onChangeText={handleTyping}
          multiline
          onFocus={() => setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200)}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Ionicons name="send" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 20, paddingTop: 60, backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.grayLight,
  },
  backBtn: { padding: 4 },
  headerInfo: { alignItems: 'center' },
  headerName: { fontSize: 16, fontWeight: '700', color: colors.text },
  typingText: { fontSize: 12, color: colors.mint, fontStyle: 'italic' },
  messagesList: { padding: 16, paddingBottom: 20 },
  messageBubble: {
    maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 10,
  },
  myMessage: {
    alignSelf: 'flex-end', backgroundColor: colors.coral,
    borderBottomRightRadius: 4,
  },
  theirMessage: {
    alignSelf: 'flex-start', backgroundColor: colors.white,
    borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.grayLight,
  },
  messageText: { fontSize: 15, lineHeight: 20 },
  myMessageText: { color: colors.white },
  theirMessageText: { color: colors.text },
  timeText: { fontSize: 10, color: colors.white + '99', marginTop: 4, textAlign: 'right' },
  inputContainer: {
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 30 : 12, // Marge pour l'iPhone
    backgroundColor: colors.white, 
    borderTopWidth: 1, 
    borderColor: colors.grayLight,
  },
  input: {
    flex: 1, backgroundColor: colors.grayLight, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 15,
    maxHeight: 100, color: colors.text,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.coral,
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: colors.gray, fontSize: 14 },
});