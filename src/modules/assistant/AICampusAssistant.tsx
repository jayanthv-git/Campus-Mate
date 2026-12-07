import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowUpRight, MessageSquare, Plus, Send, Sparkles } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassButton,
  GlassCard,
  GlassPanel,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';

const SUGGESTED_QUESTIONS = [
  'Where is the Python laboratory?',
  'What events are happening this week?',
  'How can I find a senior mentor?',
  'Where can I access academic resources?',
  "What is today's canteen menu?",
];

export default function AICampusAssistant() {
  const navigate = useNavigate();
  const conversations = useCampusStore((s) => s.conversations);
  const activeId = useCampusStore((s) => s.activeConversationId);
  const selectConversation = useCampusStore((s) => s.selectConversation);
  const createConversation = useCampusStore((s) => s.createConversation);
  const sendPrompt = useCampusStore((s) => s.sendAssistantPrompt);

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const timerRef = useRef<number | null>(null);

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSend = (text: string) => {
    const clean = text.trim();
    if (!clean || typing) return;
    setInput('');
    setTyping(true);
    timerRef.current = window.setTimeout(() => {
      sendPrompt(clean);
      setTyping(false);
    }, 360);
  };

  return (
    <ModuleShell accentColor="#b7a0ff">
      <ModuleHeader
        eyebrow="AI CAMPUS ASSISTANT · CONVERSATIONAL COMPANION"
        moduleNumber="09"
        signature
        title="Ask anything about your campus."
        subtitle="Navigate labs, weekly schedules, mentorship pathways, and dining updates. Local demonstration responses preview the Phase 4 AI adapter."
        badge={<span className="cm-badge">Local Demo Responses · Phase 4 Live AI</span>}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(230px, 280px) minmax(0, 1fr)',
          gap: 18,
          alignItems: 'stretch',
        }}
        className="cm-assistant-layout"
      >
        {/* Conversation History Sidebar */}
        <GlassPanel variant="subtle" padding={16} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <GlassButton
            variant="accent"
            onClick={() => createConversation()}
            iconLeft={<Plus size={15} />}
          >
            New Conversation
          </GlassButton>

          <div className="cm-mono-label" style={{ marginTop: 4 }}>
            Conversation History
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {conversations.map((conv) => {
              const selected = conv.id === activeConv?.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => selectConversation(conv.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    textAlign: 'left',
                    border: selected
                      ? '1px solid rgba(183, 160, 255, 0.45)'
                      : '1px solid rgba(255,255,255,0.06)',
                    background: selected ? 'rgba(183, 160, 255, 0.14)' : 'rgba(255,255,255,0.025)',
                  }}
                >
                  <MessageSquare size={15} style={{ marginTop: 2, color: selected ? '#d9ccff' : 'var(--cm-muted)' }} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'var(--cm-pearl)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {conv.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--cm-muted)', marginTop: 2 }}>{conv.updatedAt}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </GlassPanel>

        {/* Main Chat Area */}
        <GlassPanel variant="elevated" padding={20} style={{ display: 'flex', flexDirection: 'column', gap: 18, minHeight: 540 }}>
          {/* Spatial AI Identity Orb Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              paddingBottom: 14,
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle at 35% 30%, #ffffff, #b7a0ff 38%, #7857ff 70%, rgba(23,21,43,0.95) 100%)',
                boxShadow: '0 0 26px rgba(183, 160, 255, 0.45), inset 0 0 12px rgba(133, 202, 255, 0.5)',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                CampusMate Spatial Companion
                <span className="cm-badge cm-badge--accent">Demo Adapter</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>
                Grounded in your demo timetable, campus map, events, and canteen catalog.
              </div>
            </div>
          </div>

          {/* Messages or Empty State */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto', maxHeight: 420 }} data-scroll>
            {(!activeConv || activeConv.messages.length === 0) && !typing ? (
              <div
                style={{
                  margin: 'auto',
                  textAlign: 'center',
                  maxWidth: 520,
                  padding: '24px 12px',
                  display: 'grid',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    margin: '0 auto',
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle at 35% 30%, #f4f1ff, #b7a0ff 42%, #7857ff 74%, transparent 100%)',
                    boxShadow: '0 0 42px rgba(120, 87, 255, 0.48)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Sparkles size={24} color="#080911" />
                </div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>Where would you like to begin?</h2>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', lineHeight: 1.6 }}>
                  Select a suggested campus prompt below or ask your own question.
                </p>
              </div>
            ) : (
              <>
                {activeConv?.messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '86%',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        padding: '13px 16px',
                        borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background:
                          msg.role === 'user'
                            ? 'linear-gradient(135deg, rgba(120, 87, 255, 0.34), rgba(133, 202, 255, 0.2))'
                            : 'rgba(255, 255, 255, 0.045)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        fontSize: 13.5,
                        lineHeight: 1.6,
                        color: 'var(--cm-pearl)',
                      }}
                    >
                      {msg.isDemoResponse && (
                        <div className="cm-mono-label" style={{ marginBottom: 5, color: '#b7a0ff' }}>
                          Simulated Assistant · {msg.timestamp}
                        </div>
                      )}
                      {msg.content}
                    </div>

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {msg.recommendations.map((rec) => (
                          <GlassCard
                            key={rec.title}
                            accentColor="#b7a0ff"
                            interactive
                            onClick={() => navigate(rec.route)}
                            style={{ padding: '11px 14px', minWidth: 210, display: 'flex', alignItems: 'center', gap: 10 }}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 600 }}>{rec.title}</div>
                              <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{rec.subtitle}</div>
                            </div>
                            <ArrowUpRight size={15} style={{ color: '#b7a0ff' }} />
                          </GlassCard>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {typing && (
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      padding: '11px 16px',
                      borderRadius: '16px 16px 16px 4px',
                      background: 'rgba(255,255,255,0.045)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      fontSize: 12,
                      color: '#b7a0ff',
                    }}
                  >
                    Preparing demo campus response...
                  </div>
                )}
              </>
            )}
          </div>

          {/* Suggested Prompts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => triggerSend(q)}
                className="cm-badge"
                style={{ cursor: 'pointer', padding: '6px 11px' }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerSend(input);
            }}
            style={{ display: 'flex', gap: 10 }}
          >
            <input
              type="text"
              className="cm-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Room 204, mentors, events, or today's canteen menu..."
              aria-label="Message AI Campus Assistant"
            />
            <GlassButton type="submit" variant="primary" disabled={!input.trim() || typing} iconRight={<Send size={14} />}>
              Send
            </GlassButton>
          </form>
        </GlassPanel>
      </div>
    </ModuleShell>
  );
}
