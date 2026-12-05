import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const initialMessages = [
  {
    id: 'welcome',
    sender: 'assistant',
    text: 'Merhaba! Garajım hakkında nasıl yardımcı olabilirim?',
  },
];

function getDemoReply(message) {
  const normalizedMessage = message.toLocaleLowerCase('tr-TR');

  if (normalizedMessage.includes('araç') || normalizedMessage.includes('arac')) {
    return 'Araçlarını sol menüdeki Araçlar sayfasından görüntüleyebilir ve yönetebilirsin.';
  }
  if (normalizedMessage.includes('bakım') || normalizedMessage.includes('bakim')) {
    return 'Bakım kayıtlarını Bakımlar sayfasında görebilir, Bakım Ekle düğmesiyle yeni kayıt oluşturabilirsin.';
  }
  if (normalizedMessage.includes('profil')) {
    return 'Profil sayfasından kişisel bilgilerini ve Garajım tercihlerini düzenleyebilirsin.';
  }
  if (normalizedMessage.includes('şifre') || normalizedMessage.includes('sifre')) {
    return 'Ayarlar sayfasındaki Şifreyi değiştir akışını kullanabilirsin. Bu demo uygulamada gerçek şifre güncellemesi yapılmaz.';
  }

  return 'Bu demo asistan şu anda araç, bakım, profil ve ayarlar konularında yardımcı olabilir.';
}

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages]);

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      setError('Göndermek için bir mesaj yaz.');
      return;
    }

    const messageId = Date.now();
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: `${messageId}-user`, sender: 'user', text },
      { id: `${messageId}-assistant`, sender: 'assistant', text: getDemoReply(text) },
    ]);
    setDraft('');
    setError('');
  }

  return (
    <div className="chatbot-widget">
      {isOpen && (
        <section
          id="chatbot-panel"
          className="chatbot-panel"
          role="dialog"
          aria-label="Garajım Asistanı"
          aria-modal="false"
        >
          <header className="chatbot-header">
            <span className="chatbot-header-icon">
              <Bot aria-hidden="true" />
            </span>
            <div className="chatbot-header-copy">
              <h2>Garajım Asistanı</h2>
              <p>Demo asistan</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Sohbeti kapat"
              onClick={() => setIsOpen(false)}
              className="chatbot-close-button"
            >
              <X aria-hidden="true" />
            </Button>
          </header>

          <div className="chatbot-messages" aria-live="polite">
            {messages.map((message) => (
              <div
                className={`chatbot-message chatbot-message-${message.sender}`}
                key={message.id}
              >
                {message.sender === 'assistant' && (
                  <span className="chatbot-message-icon">
                    <Bot aria-hidden="true" />
                  </span>
                )}
                <p>{message.text}</p>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="chatbot-message-input">Mesajın</label>
            <input
              id="chatbot-message-input"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setError('');
              }}
              placeholder="Mesajını yaz..."
              autoComplete="off"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!draft.trim()}
              aria-label="Mesajı gönder"
              className="chatbot-send-button"
            >
              <Send aria-hidden="true" />
            </Button>
            {error && <span className="chatbot-form-error" role="alert">{error}</span>}
          </form>
        </section>
      )}

      <Button
        type="button"
        size="icon"
        className="chatbot-launcher"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Sohbeti kapat' : 'Sohbeti aç'}
        aria-expanded={isOpen}
        aria-controls="chatbot-panel"
      >
        {isOpen ? <X aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
      </Button>
    </div>
  );
}

export default ChatbotWidget;
