import { useState } from 'react';
import { sendChatMessage } from '../services/aiService';

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function sendMessage(rawMessage) {
    const trimmedMessage = rawMessage.trim();
    if (!trimmedMessage || loading) return null;

    const history = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const userMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: trimmedMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    setError('');

    try {
      const data = await sendChatMessage(trimmedMessage, history);

      const aiMessage = {
        id: `${Date.now()}-model`,
        role: 'model',
        content: data.cevap,
        kullanilanAraclar: data.kullanilanAraclar,
        toplamToken: data.toplamToken,
      };

      setMessages((prev) => [...prev, aiMessage]);
      return data;
    } catch (err) {
      const message =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        'Asistan yanıt verirken bir hata oluştu.';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setError('');
  }

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearChat,
  };
}