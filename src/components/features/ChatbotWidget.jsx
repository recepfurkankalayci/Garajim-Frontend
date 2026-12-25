import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChat } from '@/hooks/useChat';

const welcomeMessage = {
  id: 'welcome',
  role: 'model',
  content: 'Merhaba! Garajım hakkında nasıl yardımcı olabilirim?',
};

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const { messages, loading, error, sendMessage, clearChat } = useChat();
  const bottomRef = useRef(null);
  const visibleMessages = messages.length > 0 ? messages : [welcomeMessage];

  useEffect(() => {
    if (isOpen) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;

    const response = await sendMessage(text);
    if (response) setDraft('');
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
              <p>Garajım asistanı</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Sohbeti temizle"
              title="Sohbeti temizle"
              onClick={() => {
                clearChat();
                setDraft('');
              }}
              disabled={loading}
              className="text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]"
            >
              <RotateCcw aria-hidden="true" />
            </Button>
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
            {visibleMessages.map((message) => (
              <div
                className={`chatbot-message chatbot-message-${
                  message.role === 'model' ? 'assistant' : 'user'
                }`}
                key={message.id}
              >
                {message.role === 'model' && (
                  <span className="chatbot-message-icon">
                    <Bot aria-hidden="true" />
                  </span>
                )}
                <p>{message.content}</p>
              </div>
            ))}
            {loading && (
              <div className="chatbot-message chatbot-message-assistant" role="status">
                <span className="chatbot-message-icon">
                  <Bot aria-hidden="true" />
                </span>
                <p>Yazıyor...</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="chatbot-message-input">Mesajın</label>
            <input
              id="chatbot-message-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Mesajını yaz..."
              autoComplete="off"
              disabled={loading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !draft.trim()}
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
