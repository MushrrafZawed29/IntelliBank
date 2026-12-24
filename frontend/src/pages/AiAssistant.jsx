
import { useState } from 'react';
import {
  Bot,
  Send,
  User,
  Sparkles,
  LoaderCircle,
} from 'lucide-react';

import api from '../services/api';

function AiAssistant() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! Welcome to IntelliBank AI Assistant. How can I help you with your banking queries today?',
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [provider, setProvider] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    if (trimmedMessage.length > 1000) {
      setError('Message cannot exceed 1000 characters.');
      return;
    }

    setError('');

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: trimmedMessage,
      },
    ]);

    setMessage('');
    setLoading(true);

    try {
      const response = await api.post('/ai/chat', {
        message: trimmedMessage,
      });

      const data = response.data;

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content:
            data.assistantResponse ||
            'No response received from the assistant.',
          category: data.category,
          provider: data.provider,
        },
      ]);

      if (data.provider) {
        setProvider(data.provider);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to connect to AI Assistant. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">

      <section className="welcome-section">
        <div>
          <h2>IntelliBank AI Assistant</h2>
          <p>
            Your intelligent banking assistant powered by Gemini AI.
          </p>
        </div>

        <Sparkles size={28} />
      </section>

      <section
        className="quick-section"
        style={{
          maxWidth: '900px',
          margin: '0 auto',
        }}
      >

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: '#dbeafe',
              color: '#1d4ed8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bot size={25} />
          </div>

          <div>
            <h3>Banking Assistant</h3>
            <p>
              {provider
                ? `Connected Provider: ${provider}`
                : 'Ready to assist you'}
            </p>
          </div>
        </div>

        <div
          style={{
            minHeight: '350px',
            maxHeight: '500px',
            overflowY: 'auto',
            padding: '15px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            marginBottom: '18px',
          }}
        >

          {messages.map((item, index) => {
            const isUser = item.role === 'user';

            return (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  gap: '10px',
                  marginBottom: '18px',
                }}
              >

                {!isUser && (
                  <div style={{ color: '#2563eb', paddingTop: '10px' }}>
                    <Bot size={22} />
                  </div>
                )}

                <div
                  style={{
                    maxWidth: '80%',
                    padding: '13px 16px',
                    borderRadius: '12px',
                    background: isUser ? '#2563eb' : '#ffffff',
                    color: isUser ? '#ffffff' : '#1e293b',
                    border: isUser ? 'none' : '1px solid #e2e8f0',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    lineHeight: '1.6',
                  }}
                >
                  {item.content}

                  {(item.category || item.provider) && (
                    <div
                      style={{
                        fontSize: '11px',
                        marginTop: '10px',
                        opacity: 0.7,
                      }}
                    >
                      {item.category && `Category: ${item.category}`}
                      {item.category && item.provider && ' · '}
                      {item.provider && `Provider: ${item.provider}`}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div style={{ color: '#2563eb', paddingTop: '10px' }}>
                    <User size={22} />
                  </div>
                )}

              </div>
            );
          })}

          {loading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#64748b',
                padding: '10px',
              }}
            >
              <LoaderCircle size={20} />
              AI Assistant is typing...
            </div>
          )}

        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
          }}
        >
          <input
            type="text"
            placeholder="Ask your banking question..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={1000}
            disabled={loading}
            required
            style={{
              flex: 1,
              minWidth: 0,
              padding: '14px',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              fontSize: '14px',
            }}
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
            aria-label="Send message"
            style={{
              border: 'none',
              borderRadius: '10px',
              padding: '14px 18px',
              background: '#2563eb',
              color: '#ffffff',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            <Send size={19} />
          </button>

        </form>

        <p
          style={{
            fontSize: '12px',
            color: '#64748b',
            marginTop: '10px',
          }}
        >
          Maximum 1000 characters per message.
        </p>

      </section>

    </div>
  );
}

export default AiAssistant;
