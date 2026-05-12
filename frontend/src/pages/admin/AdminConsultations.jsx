import { useEffect, useState, useRef, useCallback } from 'react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  open:     { label: '待回覆',  bg: '#fff3e0', color: '#f57c00' },
  answered: { label: '已回覆',  bg: '#e3f2fd', color: '#1565c0' },
  closed:   { label: '已關閉',  bg: '#f3e5f5', color: '#7b1fa2' },
};

function timeAgo(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso)) / 1000;
  if (diff < 60) return '剛剛';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分鐘前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小時前`;
  return `${Math.floor(diff / 86400)} 天前`;
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function AdminConsultations() {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  const loadList = useCallback(async () => {
    try {
      const data = await api.adminConsultations(filter);
      setList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const loadConversation = useCallback(async (id) => {
    try {
      const data = await api.adminGetConsultation(id);
      setMessages(data.messages || []);
      // refresh list to update unread badges
      loadList();
    } catch (err) {
      console.error(err);
    }
  }, [loadList]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const startPolling = useCallback((id) => {
    stopPolling();
    pollRef.current = setInterval(() => {
      if (!selected) return;
      loadConversation(id).catch(() => {});
    }, 4000);
  }, [selected, loadConversation]);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const handleSelect = (item) => {
    stopPolling();
    setSelected(item);
    setReplyText('');
    loadConversation(item.id);
    startPolling(item.id);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleReply = async () => {
    if (!replyText.trim() || sending) return;
    setSending(true);
    try {
      await api.adminReplyConsultation(selected.id, replyText.trim());
      setReplyText('');
      await loadConversation(selected.id);
    } catch (err) {
      alert('傳送失敗：' + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleClose = async () => {
    if (!selected) return;
    try {
      await api.adminCloseConsultation(selected.id);
      setSelected(null);
      setMessages([]);
      loadList();
    } catch (err) {
      alert('操作失敗：' + err.message);
    }
  };

  const filteredList = filter === 'all'
    ? list
    : list.filter(c => c.status === filter);

  const unreadMap = {};
  list.forEach(c => { unreadMap[c.id] = c.unread_admin; });

  return (
    <div className="page">
      <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 120px)', minHeight: 500 }}>
        {/* Left panel: conversation list */}
        <div style={{
          width: 320,
          flexShrink: 0,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>客服訊息</h2>
              <Link to="/admin" style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'none' }}>← 返回</Link>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[['all', '全部'], ['open', '待回覆'], ['answered', '已回覆'], ['closed', '已關閉']].map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => { setFilter(k); setSelected(null); }}
                  style={{
                    padding: '4px 12px',
                    borderRadius: 16,
                    border: '1px solid',
                    borderColor: filter === k ? 'var(--primary)' : 'var(--border)',
                    background: filter === k ? 'var(--primary-light)' : 'transparent',
                    color: filter === k ? 'var(--primary)' : 'var(--text-muted)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>載入中...</div>
            ) : filteredList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
                <div>目前沒有訊息</div>
              </div>
            ) : (
              filteredList.map(item => {
                const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.open;
                const unread = unreadMap[item.id] || 0;
                const isSelected = selected?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      background: isSelected ? 'var(--primary-light)' : 'transparent',
                      borderLeft: isSelected ? '3px solid var(--primary)' : '3px solid transparent',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{timeAgo(item.updated_at)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {item.email || '無 email'}
                      </span>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {unread > 0 && (
                          <span style={{
                            background: '#ef4444',
                            color: '#fff',
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '1px 6px',
                            borderRadius: 10,
                          }}>
                            {unread}
                          </span>
                        )}
                        <span style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 10,
                          background: statusCfg.bg,
                          color: statusCfg.color,
                        }}>
                          {statusCfg.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right panel: conversation detail */}
        {selected ? (
          <div style={{
            flex: 1,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}>
            {/* Header */}
            <div style={{
              padding: '14px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg)',
            }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {selected.email || '訪客'} · {selected.session_id.slice(0, 16)}... · {formatTime(selected.created_at)} 發起
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {selected.status !== 'closed' && (
                  <button
                    onClick={handleClose}
                    style={{
                      padding: '6px 16px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'transparent',
                      color: 'var(--text-muted)',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    結束對話
                  </button>
                )}
                {selected.status === 'closed' && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>已關閉</span>
                )}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginTop: 40 }}>
                  尚無訊息
                </div>
              )}
              {messages.map(msg => {
                const isUser = msg.sender === 'user';
                const isBot = msg.sender === 'bot';
                const isAdmin = msg.sender === 'admin';
                const isSystem = msg.sender === 'system';
                if (isSystem) {
                  return (
                    <div key={msg.id} style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', padding: '4px 0' }}>
                      {msg.text}
                    </div>
                  );
                }
                return (
                  <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', gap: 3 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {isAdmin && <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)' }}>管理員</span>}
                      {isBot && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>小美</span>}
                      {isUser && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{selected.name}</span>}
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatTime(msg.created_at)}</span>
                    </div>
                    <div style={{
                      maxWidth: '70%',
                      padding: '9px 14px',
                      borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                      background: isUser ? 'linear-gradient(135deg, var(--primary), #00b4d8)' : 'var(--bg-secondary)',
                      color: isUser ? '#fff' : 'var(--text)',
                      fontSize: 13,
                      lineHeight: 1.5,
                      wordBreak: 'break-word',
                    }}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Reply input */}
            {selected.status !== 'closed' && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleReply();
                    }
                  }}
                  placeholder="輸入回覆內容（Enter 送出，Shift+Enter 換行）..."
                  disabled={sending}
                  rows={2}
                  style={{
                    flex: 1,
                    padding: '9px 14px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    fontSize: 13,
                    color: 'var(--text)',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim() || sending}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: replyText.trim() && !sending ? 'var(--primary)' : 'var(--border)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: replyText.trim() && !sending ? 'pointer' : 'not-allowed',
                    whiteSpace: 'nowrap',
                    alignSelf: 'flex-end',
                  }}
                >
                  {sending ? '傳送中...' : '送出回覆'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            gap: 12,
          }}>
            <div style={{ fontSize: 56 }}>💬</div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>選擇一則對話</div>
            <div style={{ fontSize: 13 }}>點擊左側列表查看客戶訊息</div>
          </div>
        )}
      </div>
    </div>
  );
}
