import { useState, useEffect } from 'react';
import CharacterCreation from './components/CharacterCreation';
import GameWorld from './components/GameWorld';
import { Character } from '@metaverse/shared';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkExistingCharacter();
  }, []);

  const checkExistingCharacter = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/character/me`);
      if (response.data.success && response.data.character) {
        setCharacter(response.data.character);
      }
    } catch (error) {
      console.error('Error checking character:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCharacterCreated = (newCharacter: Character) => {
    setCharacter(newCharacter);
  };

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          fontSize: '24px',
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {character ? (
        <GameWorld character={character} />
      ) : (
        <CharacterCreation onCharacterCreated={handleCharacterCreated} />
      )}
    </div>
  );
}

export default App;
