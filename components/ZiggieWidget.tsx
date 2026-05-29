'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ToolCallInfo {
  toolId: string;
  toolName: string;
  params: Record<string, any>;
  success: boolean;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  feedbackGiven?: 'up' | 'down' | null;
  toolCall?: ToolCallInfo | null;
}

interface ZiggieWidgetProps {
  apiUrl?: string;
  appName?: string;
  position?: 'bottom-right' | 'bottom-left';
  primaryColor?: string;
}

const styles = {
  button: {
    position: 'fixed' as const,
    bottom: '24px',
    right: '24px',
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 20px rgba(124, 58, 237, 0.4)',
    zIndex: 99999,
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  buttonHover: {
    transform: 'scale(1.1)',
    boxShadow: '0 6px 24px rgba(124, 58, 237, 0.6)',
  },
  panel: {
    position: 'fixed' as const,
    bottom: '96px',
    right: '24px',
    width: '380px',
    height: '520px',
    borderRadius: '16px',
    background: '#ffffff',
    boxShadow: '0 8px 40px rgba(0, 0, 0, 0.15)',
    zIndex: 99998,
    display: 'flex',
    flexDirection: 'column' as const,
    overflow: 'hidden',
    border: '1px solid #e5e7eb',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    color: 'white',
    padding: '16px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: 600 as const,
    margin: 0,
  },
  headerSubtitle: {
    fontSize: '12px',
    opacity: 0.8,
    margin: 0,
  },
  closeBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    borderRadius: '8px',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
  },
  messages: {
    flex: 1,
    overflowY: 'auto' as const,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  messageBubbleUser: {
    alignSelf: 'flex-end' as const,
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    color: 'white',
    padding: '10px 14px',
    borderRadius: '14px 14px 4px 14px',
    maxWidth: '80%',
    fontSize: '14px',
    lineHeight: '1.4',
  },
  messageBubbleAssistant: {
    alignSelf: 'flex-start' as const,
    background: '#f3f4f6',
    color: '#1f2937',
    padding: '10px 14px',
    borderRadius: '14px 14px 14px 4px',
    maxWidth: '80%',
    fontSize: '14px',
    lineHeight: '1.4',
  },
  feedbackRow: {
    display: 'flex',
    gap: '4px',
    marginTop: '4px',
  },
  feedbackBtn: {
    background: 'none',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    cursor: 'pointer',
    padding: '2px 8px',
    fontSize: '14px',
    transition: 'background 0.2s',
  },
  feedbackBtnActive: {
    background: '#e0e7ff',
    borderColor: '#7c3aed',
  },
  inputArea: {
    display: 'flex',
    padding: '12px 16px',
    borderTop: '1px solid #e5e7eb',
    gap: '8px',
  },
  input: {
    flex: 1,
    border: '1px solid #d1d5db',
    borderRadius: '10px',
    padding: '10px 14px',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'none' as const,
  },
  sendBtn: {
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600 as const,
  },
  footer: {
    textAlign: 'center' as const,
    padding: '8px',
    fontSize: '11px',
    color: '#9ca3af',
    borderTop: '1px solid #f3f4f6',
  },
  typing: {
    alignSelf: 'flex-start' as const,
    background: '#f3f4f6',
    color: '#6b7280',
    padding: '10px 14px',
    borderRadius: '14px 14px 14px 4px',
    fontSize: '14px',
    fontStyle: 'italic' as const,
  },
  welcome: {
    textAlign: 'center' as const,
    color: '#6b7280',
    padding: '20px',
    fontSize: '14px',
    lineHeight: '1.5',
  },
  toolBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: '#ede9fe',
    color: '#6d28d9',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 500 as const,
    marginBottom: '4px',
    alignSelf: 'flex-start' as const,
  },
};

export function ZiggieWidget({
  apiUrl = 'http://localhost:3001',
  appName = 'this app',
  position = 'bottom-right',
}: ZiggieWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sessionId: sessionId,
          context: {
            pageUrl: window.location.href,
            pagePath: window.location.pathname,
          },
        }),
      });

      const data = await res.json();

      if (!sessionId) {
        setSessionId(data.sessionId);
      }

      const assistantMsg: Message = {
        id: data.messageId || `asst-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        feedbackGiven: null,
        toolCall: data.toolCall || null,
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I had trouble connecting. Please try again.',
        feedbackGiven: null,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendFeedback = async (messageId: string, helpful: boolean) => {
    setMessages(prev =>
      prev.map(m =>
        m.id === messageId ? { ...m, feedbackGiven: helpful ? 'up' : 'down' } : m
      )
    );

    try {
      await fetch(`${apiUrl}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, helpful }),
      });
    } catch {
      // Silently fail
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const positionStyle = position === 'bottom-left'
    ? { left: '24px', right: 'auto' }
    : {};

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        style={{
          ...styles.button,
          ...(isHovering ? styles.buttonHover : {}),
          ...positionStyle,
        }}
        aria-label="Toggle Ziggie chat"
      >
        {isOpen ? (
          <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <text x="6" y="22" fontSize="22" fontWeight="bold" fill="white" fontFamily="system-ui">Z</text>
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div style={{ ...styles.panel, ...positionStyle }}>
          <div style={styles.header}>
            <div>
              <p style={styles.headerTitle}>Ziggie</p>
              <p style={styles.headerSubtitle}>AI assistant for {appName}</p>
            </div>
            <button onClick={() => setIsOpen(false)} style={styles.closeBtn}>
              x
            </button>
          </div>

          <div style={styles.messages}>
            {messages.length === 0 && (
              <div style={styles.welcome}>
                <p><strong>Hey! I'm Ziggie.</strong></p>
                <p>Ask me anything about {appName}. I know how it works inside and out.</p>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id}>
                {msg.toolCall && (
                  <div style={styles.toolBadge}>
                    <span>&#9889;</span> Called: {msg.toolCall.toolName}
                  </div>
                )}
                <div
                  style={
                    msg.role === 'user'
                      ? styles.messageBubbleUser
                      : styles.messageBubbleAssistant
                  }
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && (
                  <div style={styles.feedbackRow}>
                    <button
                      onClick={() => sendFeedback(msg.id, true)}
                      style={{
                        ...styles.feedbackBtn,
                        ...(msg.feedbackGiven === 'up' ? styles.feedbackBtnActive : {}),
                      }}
                      disabled={msg.feedbackGiven !== null && msg.feedbackGiven !== undefined}
                    >
                      👍
                    </button>
                    <button
                      onClick={() => sendFeedback(msg.id, false)}
                      style={{
                        ...styles.feedbackBtn,
                        ...(msg.feedbackGiven === 'down' ? styles.feedbackBtnActive : {}),
                      }}
                      disabled={msg.feedbackGiven !== null && msg.feedbackGiven !== undefined}
                    >
                      👎
                    </button>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div style={styles.typing}>
                Ziggie is thinking...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputArea}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              rows={1}
              style={styles.input}
            />
            <button onClick={sendMessage} disabled={isLoading} style={styles.sendBtn}>
              Send
            </button>
          </div>

          <div style={styles.footer}>
            Powered by Ziggie
          </div>
        </div>
      )}
    </>
  );
}
