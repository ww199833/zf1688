import { useState, useEffect, useRef } from 'react';

const GREETING = '您好！歡迎來到中豪易購國際貿易，我是線上客服小美，有什麼可以幫到您的嗎？😊';

const QUICK_REPLIES = [
  '查詢訂單進度',
  '商品問題',
  '退換貨申請',
  '優惠活動',
  '其他問題',
];

const AUTO_REPLIES = {
  '查詢訂單進度': '請提供您的訂單編號，小美立刻為您查詢！我們的訂單通常在 3-5 個工作天內送達。',
  '商品問題': '請問您想了解哪個商品的資訊呢？小美可以幫您介紹商品特色、尺寸或庫存情況～',
  '退換貨申請': '我們提供 7 天無條件退換貨服務，請告訴小美您的訂單編號，我來幫您處理！',
  '優惠活動': '目前新會員首購九折優惠中，全站滿千免運！您想要的商品剛好有活動嗎？',
  '其他問題': '好的，小美在此為您服務！請詳細說明您的問題，小美會盡快回覆您～',
};

export default function OnlineService() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [agentTyping, setAgentTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setTimeout(() => {
        setAgentTyping(true);
        setTimeout(() => {
          setMessages([{ from: 'agent', text: GREETING }]);
          setAgentTyping(false);
        }, 1000);
      }, 300);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, agentTyping]);

  const sendReply = (text) => {
    setMessages(m => [...m, { from: 'user', text }]);
    setInput('');
    setTimeout(() => {
      setAgentTyping(true);
      setTimeout(() => {
        const reply = Object.entries(AUTO_REPLIES).find(([k]) => text.includes(k))?.[1] || '感謝您的訊息！小美已收到您的問題，我們的客服團隊會在 24 小時內回覆您。如有緊急需求，歡迎致電 02-2885-1234。';
        setMessages(m => [...m, { from: 'agent', text: reply }]);
        setAgentTyping(false);
      }, 800 + Math.random() * 600);
    }, 200);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    sendReply(input.trim());
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          style={{
            position: 'fixed',
            bottom: 28,
            right: 28,
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), #00b4d8)',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 6px 24px rgba(0,212,170,0.4)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          className="chat-btn-shake"
        >
          <style>{`
            @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
            @keyframes shake {
              0%,88%,100%{transform:translateX(0) translateY(0) rotate(0deg) scale(1)}
              89%{transform:translateX(-10px) translateY(-4px) rotate(-3deg) scale(1.08)}
              91%{transform:translateX(12px) translateY(-6px) rotate(3deg) scale(1.1)}
              93%{transform:translateX(-14px) translateY(-3px) rotate(-4deg) scale(1.08)}
              95%{transform:translateX(10px) translateY(-5px) rotate(3deg) scale(1.1)}
              97%{transform:translateX(-8px) translateY(-2px) rotate(-2deg) scale(1.06)}
              99%{transform:translateX(6px) translateY(-3px) rotate(2deg) scale(1.05)}
            }
            .chat-btn-shake { animation: shake 10s infinite; }
          `}</style>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span style={{
            position: 'absolute',
            top: -4,
            right: -4,
            width: 20,
            height: 20,
            background: '#ef4444',
            borderRadius: '50%',
            fontSize: 12,
            fontWeight: 800,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid var(--bg)',
            animation: 'pulse 2s infinite',
          }}>
            1
          </span>
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          width: 360,
          height: 520,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          boxShadow: '0 16px 64px rgba(0,0,0,0.4)',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            padding: '14px 16px',
            background: 'linear-gradient(135deg, var(--primary), #00b4d8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                position: 'relative',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 10,
                  height: 10,
                  background: '#4ade80',
                  borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.2)',
                }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>線上客服小美</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>線上 · 馬上回覆</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: 'none',
                borderRadius: 8,
                width: 32,
                height: 32,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 18,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '75%',
                  padding: '10px 14px',
                  borderRadius: m.from === 'user'
                    ? '14px 14px 4px 14px'
                    : '14px 14px 14px 4px',
                  background: m.from === 'user'
                    ? 'linear-gradient(135deg, var(--primary), #00b4d8)'
                    : 'var(--bg-secondary)',
                  color: m.from === 'user' ? '#fff' : 'var(--text)',
                  fontSize: 13,
                  lineHeight: 1.5,
                  wordBreak: 'break-word',
                }}>
                  {m.text}
                </div>
              </div>
            ))}

            {agentTyping && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '14px 14px 14px 4px',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  gap: 4,
                  alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'var(--text-muted)',
                      animation: `typingDot 1.2s infinite ${i * 0.2}s`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 2 && !agentTyping && (
            <div style={{
              padding: '8px 14px',
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              borderTop: '1px solid var(--border)',
            }}>
              {QUICK_REPLIES.map(r => (
                <button
                  key={r}
                  onClick={() => sendReply(r)}
                  style={{
                    padding: '5px 12px',
                    background: 'rgba(0,212,170,0.08)',
                    border: '1px solid rgba(0,212,170,0.3)',
                    borderRadius: 20,
                    fontSize: 12,
                    color: 'var(--primary)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,170,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,170,0.08)'}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '12px 14px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            gap: 8,
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="輸入訊息..."
              style={{
                flex: 1,
                padding: '9px 14px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 22,
                fontSize: 13,
                color: 'var(--text)',
                outline: 'none',
              }}
            />
            <button
              onClick={handleSend}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), #00b4d8)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0,
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </>
  );
}
