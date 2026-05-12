import { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../api';

const GREETING = '您好！歡迎來到中豪易購國際貿易，我是線上客服小美，有什麼可以幫到您的嗎？😊';

// Social button icon SVGs
const lineIconSvg = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .632.283.632.63 0 .344-.283.629-.632.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.976C23.176 14.393 24 12.458 24 10.314" />
  </svg>
);

const fbIconSvg = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const igIconSvg = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const waIconSvg = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const wechatIconSvg = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.78.78 0 0 1 .653.089l1.738 1.014a.29.29 0 0 0 .151.049c.142 0 .257-.117.257-.261 0-.06-.022-.12-.039-.177l-.358-1.357a.53.53 0 0 1-.023-.205.506.506 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89a5.755 5.755 0 0 0-.406-.032zm-1.834 2.994c.536 0 .97.44.97.983a.976.976 0 0 1-.97.983.976.976 0 0 1-.97-.983c0-.542.434-.983.97-.983zm4.857 0c.536 0 .97.44.97.983a.976.976 0 0 1-.97.983.976.976 0 0 1-.97-.983c0-.542.434-.983.97-.983z"/>
  </svg>
);

const socialCircleBtn = (bgColor) => ({
  width: 48,
  height: 48,
  borderRadius: '50%',
  background: bgColor,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: `0 4px 16px ${bgColor}66`,
  flexShrink: 0,
  transition: 'transform 0.15s, box-shadow 0.15s',
  cursor: 'pointer',
  textDecoration: 'none',
})

function getSessionId() {
  let sid = localStorage.getItem('consultation_sid');
  if (!sid) {
    sid = 'c_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('consultation_sid', sid);
  }
  return sid;
}

export default function OnlineService() {
  const [open, setOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const [socialLinks, setSocialLinks] = useState({ line: '', whatsapp: '', facebook: '', instagram: '', wechat: '', wechat_qr: '' });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [agentTyping, setAgentTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);
  const sessionId = useRef(getSessionId());
  const [consultationId, setConsultationId] = useState(null);

  // Load social links on mount and when the social panel opens
  useEffect(() => {
    api.getSocialLinks().then(data => {
      console.log('Social links loaded:', JSON.stringify(data));
      console.log('Social links has wechat?:', data.wechat, '| has wechat_qr?:', data.wechat_qr);
      setSocialLinks(data);
    }).catch(e => console.error('Failed to load social links:', e));
  }, []);

  // Load social links when the social panel opens (re-fresh on each open)
  useEffect(() => {
    if (socialOpen) {
      api.getSocialLinks().then(data => {
        console.log('Social links (on open):', JSON.stringify(data));
        setSocialLinks(data);
      }).catch(e => console.error('Failed to load social links:', e));
    }
  }, [socialOpen]);

  // Load existing conversation when opened
  const loadConversation = useCallback(async () => {
    try {
      const data = await api.getConsultation(sessionId.current);
      if (data.consultation) {
        const msgs = data.consultation.messages || [];
        setMessages(msgs.map(m => ({
          from: m.sender === 'admin' ? 'agent' : m.sender === 'bot' ? 'agent' : 'user',
          text: m.text,
          sender: m.sender,
          id: m.id,
          created_at: m.created_at,
        })));
        setConsultationId(data.consultation.id);
      } else {
        setMessages([]);
      }
    } catch {}
  }, []);

  // Poll for new messages (especially admin replies)
  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const data = await api.getConsultation(sessionId.current);
        if (!data.consultation) return;
        const msgs = data.consultation.messages || [];
        setMessages(prev => {
          const prevMaxId = prev.length > 0 ? Math.max(...prev.map(m => m.id || 0)) : 0;
          const newMsgs = msgs.filter(m => (m.id || 0) > prevMaxId);
          if (newMsgs.length === 0) return prev;
          return msgs.map(m => ({
            from: m.sender === 'admin' ? 'agent' : m.sender === 'bot' ? 'agent' : 'user',
            text: m.text,
            sender: m.sender,
            id: m.id,
            created_at: m.created_at,
          }));
        });
      } catch {}
    }, 5000);
  }, []);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => {
    if (open) {
      loadConversation();
      startPolling();
      // Mark as read
      api.markConsultationRead(sessionId.current).catch(() => {});
    } else {
      stopPolling();
    }
    return stopPolling;
  }, [open, loadConversation, startPolling]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, agentTyping]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    setLoading(true);

    // Optimistic: add user message immediately
    const tempId = Date.now();
    setMessages(m => [...m, { from: 'user', text: text.trim(), id: tempId }]);
    const textToSend = text.trim();
    setInput('');
    setAgentTyping(true);

    try {
      const data = await api.sendConsultation({
        session_id: sessionId.current,
        text: textToSend,
      });

      if (data.consultation) {
        setConsultationId(data.consultation.id);
      }

      // Replace optimistic messages with real ones from server
      await loadConversation();
    } catch (err) {
      setMessages(m => m.filter(msg => msg.id !== tempId));
      alert('傳送失敗：' + err.message);
    } finally {
      setLoading(false);
      setAgentTyping(false);
    }
  };

  const handleSend = () => sendMessage(input);

  return (
    <>
      {/* Social + Chat buttons panel */}
      {!open && (
        <div
          id="chat-widget-root"
          style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 99999, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {/* Social icon buttons — always rendered, shown/hidden with display */}
          {socialOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14, alignItems: 'center' }}>
              {socialLinks.line && (
                <a href={`https://line.me/ti/p/~${socialLinks.line}`} target="_blank" rel="noopener noreferrer"
                  title="LINE"
                  style={{ ...socialCircleBtn('#00B800'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {lineIconSvg}
                </a>
              )}
              {socialLinks.whatsapp && (
                <a href={`https://wa.me/${socialLinks.whatsapp}`} target="_blank" rel="noopener noreferrer"
                  title="WhatsApp"
                  style={{ ...socialCircleBtn('#25D366'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {waIconSvg}
                </a>
              )}
              {socialLinks.facebook && (
                <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer"
                  title="Facebook"
                  style={{ ...socialCircleBtn('#1877F2'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {fbIconSvg}
                </a>
              )}
              {socialLinks.instagram && (
                <a href={`https://www.instagram.com/${socialLinks.instagram}`} target="_blank" rel="noopener noreferrer"
                  title="Instagram"
                  style={{ ...socialCircleBtn('#E1306C'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {igIconSvg}
                </a>
              )}
              {socialLinks.wechat && (
                <div
                  title="微信"
                  onClick={() => {
                    if (socialLinks.wechat_qr) { setOpen(true); setSocialOpen(false); }
                    else { alert('微信號：' + socialLinks.wechat + '\n（請聯繫管理員上傳 QR Code）'); }
                  }}
                  style={{ ...socialCircleBtn('#07C160'), display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {wechatIconSvg}
                </div>
              )}
            </div>
          )}

          {/* Expand/collapse button */}
          <button
            onClick={() => { console.log('btn click, socialOpen before:', socialOpen); setSocialOpen(v => !v); }}
            style={{
              width: 48, height: 48, borderRadius: '50%',
              background: socialOpen ? '#5B21B6' : 'rgba(123, 47, 255, 0.88)',
              backdropFilter: 'blur(8px)',
              border: '1.5px solid rgba(255,255,255,0.3)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(123,47,255,0.4)',
              marginBottom: 10, flexShrink: 0,
            }}
          >
            {socialOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
              </svg>
            )}
          </button>

          {/* Chat button */}
          <button
            onClick={() => { setOpen(true); setSocialOpen(false); }}
            style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), #00b4d8)',
              border: 'none', cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(0,212,170,0.45)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span style={{
              position: 'absolute', top: -4, right: -4,
              width: 20, height: 20,
              background: '#ef4444', borderRadius: '50%',
              fontSize: 12, fontWeight: 800, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--bg)',
            }}>1</span>
          </button>
        </div>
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
          zIndex: 99999,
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
            flexShrink: 0,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* 返回上一頁按鈕 */}
              <button
                onClick={() => { setOpen(false); window.history.back(); }}
                title="返回上一頁"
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
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              {/* 關閉按鈕 */}
              <button
                onClick={() => setOpen(false)}
                title="關閉"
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
            {messages.length === 0 && !agentTyping && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 20 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
                <div>送出訊息，小美立刻為您服務</div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={m.id || i} style={{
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
                  {m.sender === 'admin' && (
                    <div style={{ fontSize: 10, color: 'rgba(0,212,170,0.7)', marginTop: 4, fontWeight: 700 }}>官方回覆</div>
                  )}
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

          {/* Input */}
          <div style={{
            padding: '12px 14px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            gap: 8,
            flexShrink: 0,
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="輸入訊息..."
              disabled={loading}
              style={{
                flex: 1,
                padding: '9px 14px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 22,
                fontSize: 13,
                color: 'var(--text)',
                outline: 'none',
                opacity: loading ? 0.6 : 1,
              }}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: input.trim() && !loading
                  ? 'linear-gradient(135deg, var(--primary), #00b4d8)'
                  : 'var(--border)',
                border: 'none',
                cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0,
                transition: 'background 0.2s',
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

      {/* 微信 QR Code 彈窗 */}
      {socialLinks.wechat && socialLinks.wechat_qr && (
        <div
          onClick={() => setSocialOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 2000, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 20,
              padding: 32, textAlign: 'center',
              maxWidth: 320, width: '90%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              animation: 'fadeInUp 0.25s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#07C160', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {wechatIconSvg}
              </div>
              <span style={{ fontSize: 18, fontWeight: 800, color: '#1a1a1a' }}>微信 QR Code</span>
            </div>
            {socialLinks.wechat && (
              <div style={{ fontSize: 13, color: '#666', marginBottom: 16 }}>
                微信號：<strong style={{ color: '#07C160' }}>{socialLinks.wechat}</strong>
              </div>
            )}
            <img
              src={socialLinks.wechat_qr}
              alt="微信 QR Code"
              style={{ width: 220, height: 220, borderRadius: 12, border: '2px solid #e8f8ee', display: 'block', margin: '0 auto 20px', objectFit: 'cover' }}
            />
            <p style={{ fontSize: 13, color: '#999', margin: 0 }}>
              長按或截圖保存 QR Code 扫码添加
            </p>
            <button
              onClick={() => setSocialOpen(false)}
              style={{
                marginTop: 20, width: '100%',
                padding: '10px 0', borderRadius: 10,
                background: '#f0f0f0', color: '#555',
                border: 'none', fontSize: 14, fontWeight: 600,
                cursor: 'pointer',
              }}
            >關閉</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </>
  );
}
