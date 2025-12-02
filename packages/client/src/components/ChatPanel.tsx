import { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '@metaverse/shared';
import { SocketManager } from '../game/SocketManager';

interface Props {
  socketManager: SocketManager | null;
}

function ChatPanel({ socketManager }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socketManager) return;

    // Listen for chat messages
    socketManager.onChatMessage((message) => {
      setMessages((prev) => [...prev, message]);
    });
  }, [socketManager]);

  useEffect(() => {
    // Auto scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !socketManager) return;

    socketManager.sendChatMessage(inputMessage);
    setInputMessage('');
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        borderBottom: '2px solid #4ecdc4',
      }}
    >
      <div
        style={{
          padding: '15px',
          background: '#0f3460',
          fontWeight: 'bold',
          fontSize: '18px',
          borderBottom: '1px solid #4ecdc4',
        }}
      >
        💬 채팅
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '15px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#999', marginTop: '20px' }}>
            아직 메시지가 없습니다.
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              padding: '10px',
              background: '#0f3460',
              borderRadius: '8px',
              borderLeft: '3px solid #4ecdc4',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '5px',
                fontSize: '12px',
              }}
            >
              <span style={{ fontWeight: 'bold', color: '#4ecdc4' }}>{msg.nickname}</span>
              <span style={{ color: '#999' }}>{formatTime(msg.timestamp)}</span>
            </div>
            <div style={{ wordWrap: 'break-word' }}>{msg.message}</div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        style={{
          padding: '15px',
          background: '#0f3460',
          display: 'flex',
          gap: '10px',
          borderTop: '1px solid #4ecdc4',
        }}
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="메시지를 입력하세요..."
          style={{
            flex: 1,
            padding: '10px',
            border: '2px solid #333',
            borderRadius: '5px',
            background: '#1a1a2e',
            color: '#eee',
          }}
          maxLength={500}
        />
        <button
          type="submit"
          style={{
            padding: '10px 20px',
            background: '#4ecdc4',
            color: '#000',
            fontWeight: 'bold',
            borderRadius: '5px',
          }}
        >
          전송
        </button>
      </form>
    </div>
  );
}

export default ChatPanel;
