'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────

type WidgetState =
  | 'idle'
  | 'thinking'
  | 'tool_executing'
  | 'confirming'
  | 'navigating'
  | 'pr_proposal'
  | 'done'
  | 'error';

interface ToolCallInfo {
  toolId: string;
  toolName: string;
  params: Record<string, any>;
  success: boolean;
}

interface ConfirmationInfo {
  token: string;
  action: string;
  description: string;
  riskLevel: string;
}

interface NavigationInfo {
  url: string;
}

interface CodeFile {
  path: string;
  content?: string;
  patch?: string;
}

interface CodeChangeProposal {
  description: string;
  branch: string;
  files: CodeFile[];
  prTitle: string;
  prBody: string;
  prUrl?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  feedbackGiven?: 'up' | 'down' | null;
  toolCall?: ToolCallInfo | null;
  modelUsed?: string;
  latencyMs?: number;
  requiresConfirmation?: ConfirmationInfo | null;
  navigation?: NavigationInfo | null;
  codeChangeProposal?: CodeChangeProposal | null;
}

interface ZiggieWidgetProps {
  apiUrl?: string;
  appName?: string;
  position?: 'bottom-right' | 'bottom-left';
  primaryColor?: string;
}

// ── Color helpers ─────────────────────────────────────────────────────────────

function riskColor(risk: string): string {
  if (risk === 'high') return '#dc2626';
  if (risk === 'medium') return '#d97706';
  return '#16a34a';
}

function modelBadgeColor(model: string): { bg: string; text: string; icon: string } {
  if (model?.includes('anthropic') || model?.includes('haiku') || model?.includes('claude')) {
    return { bg: '#ede9fe', text: '#6d28d9', icon: '⚡' };
  }
  if (model?.includes('ollama') || model?.includes('llama')) {
    return { bg: '#dcfce7', text: '#15803d', icon: '🦙' };
  }
  return { bg: '#f3f4f6', text: '#6b7280', icon: '🤖' };
}

function shortModelName(model: string): string {
  if (!model) return '';
  if (model.includes('haiku')) return 'haiku';
  if (model.includes('opus')) return 'opus';
  if (model.includes('sonnet')) return 'sonnet';
  if (model.includes('claude')) return 'claude';
  if (model.includes('llama3.2')) return 'llama3.2';
  if (model.includes('llama3.1')) return 'llama3.1';
  if (model.includes('llama')) return 'llama';
  if (model.includes('ollama')) return 'ollama';
  return model.split('/').pop() || model;
}

// ── Main Widget ───────────────────────────────────────────────────────────────

export default function ZiggieWidget({
  apiUrl = 'http://localhost:3001',
  appName = 'TaskFlow',
  position = 'bottom-right',
  primaryColor = '#7c3aed',
}: ZiggieWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [widgetState, setWidgetState] = useState<WidgetState>('idle');
  const [currentTool, setCurrentTool] = useState<string | null>(null);
  const [toolLatency, setToolLatency] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, widgetState]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      if (messages.length === 0) {
        setMessages([{
          id: 'welcome',
          role: 'assistant',
          content: `👋 Hi! I'm Ziggie, your AI assistant for ${appName}. I can help you manage projects, tasks, and your team. What can I do for you?`,
        }]);
      }
    }
  }, [isOpen, appName]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || widgetState === 'thinking' || widgetState === 'tool_executing') return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setWidgetState('thinking');
    const toolStart = Date.now();

    try {
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          sessionId,
          context: {
            appName,
            pageUrl: typeof window !== 'undefined' ? window.location.href : '',
            pagePath: typeof window !== 'undefined' ? window.location.pathname : '',
          },
        }),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();

      setSessionId(data.sessionId);

      if (data.toolCall) {
        setWidgetState('tool_executing');
        setCurrentTool(data.toolCall.toolName);
        setToolLatency(data.latencyMs || null);
        await new Promise(r => setTimeout(r, 600)); // Brief display of tool execution
      }

      const assistantMsg: Message = {
        id: data.messageId || `a_${Date.now()}`,
        role: 'assistant',
        content: data.message,
        toolCall: data.toolCall || null,
        modelUsed: data.modelUsed,
        latencyMs: data.latencyMs,
        requiresConfirmation: data.requiresConfirmation || null,
        navigation: data.navigation || null,
        codeChangeProposal: data.codeChangeProposal || null,
      };

      setMessages(prev => [...prev, assistantMsg]);

      if (data.requiresConfirmation) {
        setWidgetState('confirming');
      } else if (data.navigation) {
        setWidgetState('navigating');
      } else if (data.codeChangeProposal) {
        setWidgetState('pr_proposal');
      } else {
        setWidgetState('done');
        setTimeout(() => setWidgetState('idle'), 300);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `❌ Something went wrong: ${err.message}. Make sure the Ziggie API is running at ${apiUrl}.`,
      }]);
      setWidgetState('error');
      setTimeout(() => setWidgetState('idle'), 2000);
    } finally {
      setCurrentTool(null);
      setToolLatency(null);
    }
  }, [apiUrl, appName, sessionId, widgetState]);

  const handleConfirm = useCallback(async (token: string, proceed: boolean) => {
    setWidgetState('thinking');
    try {
      const res = await fetch(`${apiUrl}/api/chat/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, proceed }),
      });
      const data = await res.json();

      setMessages(prev => prev.map(m =>
        m.requiresConfirmation?.token === token
          ? { ...m, requiresConfirmation: null }
          : m
      ));

      const confirmMsg: Message = {
        id: data.messageId || `c_${Date.now()}`,
        role: 'assistant',
        content: data.message,
        toolCall: data.toolCall || null,
        modelUsed: data.modelUsed,
        latencyMs: data.latencyMs,
      };
      setMessages(prev => [...prev, confirmMsg]);
      setWidgetState('idle');
    } catch (err: any) {
      setWidgetState('error');
      setTimeout(() => setWidgetState('idle'), 2000);
    }
  }, [apiUrl]);

  const handleCreatePR = useCallback(async (proposal: CodeChangeProposal, msgId: string) => {
    setWidgetState('thinking');
    try {
      const res = await fetch(`${apiUrl}/api/pr/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: proposal.prTitle,
          body: proposal.prBody,
          branch: proposal.branch,
          files: proposal.files.map(f => ({
            path: f.path,
            content: f.content || f.patch || '',
          })),
          sessionId,
        }),
      });
      const data = await res.json();

      setMessages(prev => prev.map(m =>
        m.id === msgId
          ? { ...m, codeChangeProposal: { ...m.codeChangeProposal!, prUrl: data.prUrl } }
          : m
      ));

      setMessages(prev => [...prev, {
        id: `pr_${Date.now()}`,
        role: 'assistant',
        content: `🎉 PR created! [View on GitHub](${data.prUrl})`,
      }]);
      setWidgetState('idle');
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: `pr_err_${Date.now()}`,
        role: 'assistant',
        content: `❌ Failed to create PR: ${err.message}`,
      }]);
      setWidgetState('error');
      setTimeout(() => setWidgetState('idle'), 2000);
    }
  }, [apiUrl, sessionId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }, [input, sendMessage]);

  const positionStyle = position === 'bottom-left'
    ? { left: '24px', right: 'auto' }
    : { right: '24px', left: 'auto' };

  const panelPositionStyle = position === 'bottom-left'
    ? { left: '24px', right: 'auto' }
    : { right: '24px', left: 'auto' };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(o => !o)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: 'fixed',
          bottom: '24px',
          ...positionStyle,
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${primaryColor}, #a855f7)`,
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isHovered
            ? `0 6px 24px rgba(124, 58, 237, 0.6)`
            : `0 4px 20px rgba(124, 58, 237, 0.4)`,
          zIndex: 99999,
          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        aria-label="Open Ziggie assistant"
      >
        {isOpen ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '96px',
            ...panelPositionStyle,
            width: '380px',
            maxWidth: 'calc(100vw - 32px)',
            height: '560px',
            borderRadius: '16px',
            background: '#ffffff',
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.15)',
            zIndex: 99998,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          {/* Header */}
          <div style={{
            background: `linear-gradient(135deg, ${primaryColor}, #a855f7)`,
            color: 'white',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '16px',
              }}>⚡</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '15px' }}>Ziggie</div>
                <div style={{ fontSize: '11px', opacity: 0.8 }}>
                  {widgetState === 'thinking' ? 'thinking...' :
                   widgetState === 'tool_executing' ? `executing ${currentTool || ''}...` :
                   widgetState === 'confirming' ? 'awaiting confirmation' :
                   'AI assistant · ' + appName}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none', color: 'white', cursor: 'pointer',
                borderRadius: '8px', width: '28px', height: '28px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '14px',
              }}
            >✕</button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}>
            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                primaryColor={primaryColor}
                onConfirm={handleConfirm}
                onNavigate={(url) => { window.location.href = url; }}
                onCreatePR={(proposal) => handleCreatePR(proposal, msg.id)}
              />
            ))}

            {/* Status cards */}
            {widgetState === 'thinking' && <ThinkingCard />}
            {widgetState === 'tool_executing' && currentTool && (
              <ToolExecutingCard toolName={currentTool} latencyMs={toolLatency} />
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            borderTop: '1px solid #e5e7eb',
            padding: '10px 12px',
            background: '#fafafa',
          }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Ziggie anything..."
                disabled={widgetState === 'thinking' || widgetState === 'tool_executing'}
                rows={1}
                style={{
                  flex: 1,
                  border: '1px solid #d1d5db',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  fontSize: '14px',
                  resize: 'none',
                  outline: 'none',
                  fontFamily: 'inherit',
                  background: widgetState === 'thinking' ? '#f9fafb' : 'white',
                  color: '#111827',
                  lineHeight: '1.4',
                  maxHeight: '80px',
                  overflow: 'auto',
                }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || widgetState === 'thinking' || widgetState === 'tool_executing'}
                style={{
                  background: input.trim() && widgetState === 'idle' || widgetState === 'done'
                    ? `linear-gradient(135deg, ${primaryColor}, #a855f7)`
                    : '#e5e7eb',
                  border: 'none',
                  borderRadius: '10px',
                  width: '36px',
                  height: '36px',
                  cursor: input.trim() ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background 0.2s',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke={input.trim() ? 'white' : '#9ca3af'} strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <div style={{ marginTop: '6px', fontSize: '11px', color: '#9ca3af', textAlign: 'center' }}>
              Shift+Enter for new line · Enter to send
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ThinkingCard() {
  const [dots, setDots] = useState('');
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.');
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      background: '#f8f7ff',
      border: '1px solid #e0d9ff',
      borderRadius: '12px',
      padding: '12px 14px',
      fontSize: '13px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6d28d9', fontWeight: 500 }}>
        <span>⚡</span>
        <span>Classifying your request{dots}</span>
      </div>
      <div style={{ height: '1px', background: '#e0d9ff', margin: '8px 0' }} />
      <div style={{ color: '#9ca3af', fontSize: '11px' }}>Model: claude-haiku</div>
    </div>
  );
}

function ToolExecutingCard({ toolName, latencyMs }: { toolName: string; latencyMs: number | null }) {
  return (
    <div style={{
      background: '#f0fdf4',
      border: '1px solid #bbf7d0',
      borderRadius: '12px',
      padding: '12px 14px',
      fontSize: '13px',
    }}>
      <div style={{ fontWeight: 500, color: '#15803d', marginBottom: '4px' }}>🔧 {toolName}</div>
      {latencyMs && (
        <div style={{ color: '#6b7280', fontSize: '12px' }}>⏱ {latencyMs}ms</div>
      )}
    </div>
  );
}

function MessageBubble({
  msg,
  primaryColor,
  onConfirm,
  onNavigate,
  onCreatePR,
}: {
  msg: Message;
  primaryColor: string;
  onConfirm: (token: string, proceed: boolean) => void;
  onNavigate: (url: string) => void;
  onCreatePR: (proposal: CodeChangeProposal) => void;
}) {
  const isUser = msg.role === 'user';
  const badge = msg.modelUsed ? modelBadgeColor(msg.modelUsed) : null;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: isUser ? 'flex-end' : 'flex-start',
      gap: '4px',
    }}>
      <div style={{
        maxWidth: '88%',
        padding: '10px 12px',
        borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
        background: isUser
          ? `linear-gradient(135deg, ${primaryColor}, #a855f7)`
          : '#f3f4f6',
        color: isUser ? 'white' : '#111827',
        fontSize: '14px',
        lineHeight: '1.5',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {msg.content}
      </div>

      {/* Tool call badge */}
      {msg.toolCall && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: msg.toolCall.success ? '#f0fdf4' : '#fef2f2',
          border: `1px solid ${msg.toolCall.success ? '#bbf7d0' : '#fecaca'}`,
          borderRadius: '8px',
          padding: '4px 8px',
          fontSize: '11px',
          color: msg.toolCall.success ? '#15803d' : '#dc2626',
        }}>
          <span>{msg.toolCall.success ? '✓' : '✗'}</span>
          <span style={{ fontWeight: 500 }}>{msg.toolCall.toolName}</span>
          {Object.keys(msg.toolCall.params).length > 0 && (
            <span style={{ opacity: 0.7 }}>
              {Object.entries(msg.toolCall.params).slice(0, 2).map(([k, v]) => `${k}=${String(v).substring(0, 15)}`).join(', ')}
            </span>
          )}
          {msg.latencyMs && <span style={{ opacity: 0.6 }}>⏱{msg.latencyMs}ms</span>}
        </div>
      )}

      {/* Model badge */}
      {!isUser && badge && msg.modelUsed && (
        <div style={{
          background: badge.bg,
          color: badge.text,
          borderRadius: '6px',
          padding: '2px 6px',
          fontSize: '10px',
          fontWeight: 500,
        }}>
          {badge.icon} {shortModelName(msg.modelUsed)}
        </div>
      )}

      {/* Confirmation card */}
      {msg.requiresConfirmation && (
        <ConfirmationCard
          info={msg.requiresConfirmation}
          onConfirm={onConfirm}
        />
      )}

      {/* Navigation card */}
      {msg.navigation && (
        <NavigationCard
          url={msg.navigation.url}
          onNavigate={onNavigate}
        />
      )}

      {/* PR proposal card */}
      {msg.codeChangeProposal && (
        <PRProposalCard
          proposal={msg.codeChangeProposal}
          onCreatePR={onCreatePR}
        />
      )}
    </div>
  );
}

function ConfirmationCard({ info, onConfirm }: { info: ConfirmationInfo; onConfirm: (token: string, proceed: boolean) => void }) {
  const proceedColor = riskColor(info.riskLevel);

  return (
    <div style={{
      width: '100%',
      maxWidth: '340px',
      background: '#fffbeb',
      border: '1px solid #fde68a',
      borderRadius: '12px',
      padding: '14px',
      fontSize: '13px',
    }}>
      <div style={{ fontWeight: 600, marginBottom: '4px', color: '#92400e' }}>
        ⚠️ Confirm Action
      </div>
      <div style={{ color: '#78350f', marginBottom: '4px' }}>{info.action}</div>
      <div style={{ color: '#92400e', fontSize: '12px', marginBottom: '8px' }}>{info.description}</div>
      <div style={{
        display: 'inline-block',
        background: proceedColor + '20',
        color: proceedColor,
        borderRadius: '4px',
        padding: '2px 6px',
        fontSize: '11px',
        fontWeight: 600,
        marginBottom: '12px',
        textTransform: 'uppercase',
      }}>
        Risk: {info.riskLevel}
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={() => onConfirm(info.token, false)}
          style={{
            flex: 1, padding: '7px', borderRadius: '8px',
            border: '1px solid #d1d5db', background: 'white',
            color: '#6b7280', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
          }}
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm(info.token, true)}
          style={{
            flex: 1, padding: '7px', borderRadius: '8px',
            border: 'none', background: proceedColor,
            color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
          }}
        >
          Proceed →
        </button>
      </div>
    </div>
  );
}

function NavigationCard({ url, onNavigate }: { url: string; onNavigate: (url: string) => void }) {
  return (
    <div style={{
      width: '100%',
      maxWidth: '340px',
      background: '#eff6ff',
      border: '1px solid #bfdbfe',
      borderRadius: '12px',
      padding: '14px',
      fontSize: '13px',
    }}>
      <div style={{ fontWeight: 600, marginBottom: '6px', color: '#1d4ed8' }}>
        📍 Navigate
      </div>
      <div style={{ color: '#1e40af', fontSize: '12px', marginBottom: '12px' }}>
        I found the page for you: <code style={{ background: '#dbeafe', padding: '1px 4px', borderRadius: '4px' }}>{url}</code>
      </div>
      <button
        onClick={() => onNavigate(url)}
        style={{
          width: '100%', padding: '8px', borderRadius: '8px',
          border: 'none', background: '#2563eb',
          color: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
        }}
      >
        Take me there →
      </button>
    </div>
  );
}

function PRProposalCard({ proposal, onCreatePR }: { proposal: CodeChangeProposal; onCreatePR: (p: CodeChangeProposal) => void }) {
  const [showDiff, setShowDiff] = useState(false);

  return (
    <div style={{
      width: '100%',
      maxWidth: '340px',
      background: '#f0fdf4',
      border: '1px solid #86efac',
      borderRadius: '12px',
      padding: '14px',
      fontSize: '13px',
    }}>
      <div style={{ fontWeight: 600, marginBottom: '4px', color: '#15803d' }}>
        💡 Code Change Proposed
      </div>
      <div style={{ color: '#166534', marginBottom: '8px' }}>{proposal.description}</div>
      <div style={{ fontSize: '12px', color: '#4b7c59', marginBottom: '4px' }}>
        Branch: <code style={{ background: '#dcfce7', padding: '1px 4px', borderRadius: '4px' }}>{proposal.branch}</code>
      </div>
      <div style={{ fontSize: '12px', color: '#4b7c59', marginBottom: '12px' }}>
        Files: {proposal.files?.length || 0} changed
      </div>

      {proposal.prUrl ? (
        <div style={{
          padding: '8px', background: '#dcfce7', borderRadius: '8px',
          textAlign: 'center', fontSize: '12px', color: '#15803d',
        }}>
          ✅ PR created! <a href={proposal.prUrl} target="_blank" rel="noopener noreferrer"
            style={{ color: '#15803d', fontWeight: 600 }}>View on GitHub →</a>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowDiff(d => !d)}
            style={{
              flex: 1, padding: '7px', borderRadius: '8px',
              border: '1px solid #86efac', background: 'white',
              color: '#15803d', cursor: 'pointer', fontSize: '12px',
            }}
          >
            {showDiff ? 'Hide diff' : 'View diff'}
          </button>
          <button
            onClick={() => onCreatePR(proposal)}
            style={{
              flex: 1, padding: '7px', borderRadius: '8px',
              border: 'none', background: '#16a34a',
              color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
            }}
          >
            Create PR on GH
          </button>
        </div>
      )}

      {showDiff && proposal.files && (
        <div style={{
          marginTop: '10px',
          background: '#111827',
          borderRadius: '8px',
          padding: '8px',
          fontSize: '11px',
          fontFamily: 'monospace',
          color: '#d1fae5',
          maxHeight: '120px',
          overflowY: 'auto',
        }}>
          {proposal.files.map((f, i) => (
            <div key={i}>
              <div style={{ color: '#6ee7b7', marginBottom: '2px' }}>// {f.path}</div>
              <div style={{ whiteSpace: 'pre-wrap', opacity: 0.8 }}>
                {(f.content || f.patch || '').substring(0, 200)}...
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
