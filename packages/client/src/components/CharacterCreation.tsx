import { useState } from 'react';
import axios from 'axios';
import { Character } from '@metaverse/shared';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Props {
  onCharacterCreated: (character: Character) => void;
}

function CharacterCreation({ onCharacterCreated }: Props) {
  const [nickname, setNickname] = useState('');
  const [useRandom, setUseRandom] = useState(true);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setUseRandom(false);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nickname || nickname.length < 2) {
      setError('닉네임은 최소 2자 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('nickname', nickname);
      formData.append('useRandom', useRandom.toString());
      if (photoFile && !useRandom) {
        formData.append('photo', photoFile);
      }

      const response = await axios.post(`${API_URL}/api/character/create`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        onCharacterCreated(response.data.character);
      } else {
        setError(response.data.error || '캐릭터 생성에 실패했습니다.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || '캐릭터 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#16213e',
          padding: '40px',
          borderRadius: '15px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
          maxWidth: '500px',
          width: '100%',
        }}
      >
        <h1 style={{ marginBottom: '30px', textAlign: 'center', color: '#4ecdc4' }}>
          🎮 캐릭터 생성
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              닉네임
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="닉네임을 입력하세요"
              style={{ width: '100%' }}
              maxLength={20}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              캐릭터 생성 방식
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setUseRandom(true);
                  setPhotoFile(null);
                  setPreviewUrl('');
                }}
                style={{
                  flex: 1,
                  background: useRandom ? '#4ecdc4' : '#555',
                  color: useRandom ? '#000' : '#eee',
                }}
              >
                랜덤 생성
              </button>
              <button
                type="button"
                onClick={() => setUseRandom(false)}
                style={{
                  flex: 1,
                  background: !useRandom ? '#4ecdc4' : '#555',
                  color: !useRandom ? '#000' : '#eee',
                }}
              >
                사진 업로드
              </button>
            </div>
          </div>

          {!useRandom && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                전신 사진 업로드
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ width: '100%', padding: '10px', background: '#2a2a3e', border: '2px solid #333' }}
              />
              {previewUrl && (
                <div style={{ marginTop: '15px', textAlign: 'center' }}>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '10px' }}
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <div
              style={{
                padding: '10px',
                background: '#ff6b6b',
                borderRadius: '5px',
                color: '#fff',
                textAlign: 'center',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#666' : '#4ecdc4',
              color: '#000',
              padding: '15px',
              fontSize: '18px',
              fontWeight: 'bold',
            }}
          >
            {loading ? '생성 중...' : '캐릭터 생성'}
          </button>
        </form>

        <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#999' }}>
          💡 한 번 생성한 캐릭터는 IP 주소로 자동 저장됩니다.
        </p>
      </div>
    </div>
  );
}

export default CharacterCreation;
