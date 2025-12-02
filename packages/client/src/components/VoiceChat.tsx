import { useState, useEffect, useRef } from 'react';
import SimplePeer from 'simple-peer';
import { Character } from '@metaverse/shared';

interface Props {
  character: Character;
}

function VoiceChat({ character }: Props) {
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState('');
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, SimplePeer.Instance>>(new Map());

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      stopVoiceChat();
    };
  }, []);

  const startVoiceChat = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      localStreamRef.current = stream;
      setIsVoiceEnabled(true);
      setError('');

      // In a real implementation, you would set up WebRTC signaling here
      // For now, this is a placeholder
      console.log('Voice chat started');
    } catch (err: any) {
      console.error('Error accessing microphone:', err);
      setError('마이크 접근 권한이 필요합니다.');
    }
  };

  const stopVoiceChat = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    // Close all peer connections
    peersRef.current.forEach((peer) => peer.destroy());
    peersRef.current.clear();

    setIsVoiceEnabled(false);
    setIsMuted(false);
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!audioTrack.enabled);
    }
  };

  return (
    <div
      style={{
        padding: '15px',
        background: '#0f3460',
        borderTop: '2px solid #4ecdc4',
      }}
    >
      <div style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '15px' }}>
        🎤 음성 채팅
      </div>

      {error && (
        <div
          style={{
            padding: '10px',
            background: '#ff6b6b',
            borderRadius: '5px',
            marginBottom: '10px',
            fontSize: '14px',
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {!isVoiceEnabled ? (
          <button
            onClick={startVoiceChat}
            style={{
              padding: '12px',
              background: '#27ae60',
              color: '#fff',
              fontWeight: 'bold',
              borderRadius: '5px',
            }}
          >
            🎤 음성 채팅 시작
          </button>
        ) : (
          <>
            <button
              onClick={toggleMute}
              style={{
                padding: '12px',
                background: isMuted ? '#e74c3c' : '#f39c12',
                color: '#fff',
                fontWeight: 'bold',
                borderRadius: '5px',
              }}
            >
              {isMuted ? '🔇 음소거 해제' : '🔊 음소거'}
            </button>
            <button
              onClick={stopVoiceChat}
              style={{
                padding: '12px',
                background: '#e74c3c',
                color: '#fff',
                fontWeight: 'bold',
                borderRadius: '5px',
              }}
            >
              ❌ 음성 채팅 종료
            </button>
          </>
        )}
      </div>

      <div
        style={{
          marginTop: '15px',
          padding: '10px',
          background: '#1a1a2e',
          borderRadius: '5px',
          fontSize: '12px',
          color: '#999',
        }}
      >
        💡 음성 채팅은 근처에 있는 플레이어와만 통신됩니다.
        <br />
        <em>
          (참고: 완전한 WebRTC 시그널링 서버 구현이 필요합니다. 현재는 UI만 구현되어 있습니다.)
        </em>
      </div>
    </div>
  );
}

export default VoiceChat;
