-- Players table
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname VARCHAR(50) UNIQUE NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  sprite_data TEXT NOT NULL,
  position_x REAL DEFAULT 100,
  position_y REAL DEFAULT 100,
  map_type VARCHAR(20) DEFAULT 'OFFICE',
  grade VARCHAR(20) DEFAULT 'BASIC',
  movement_type VARCHAR(20) DEFAULT 'WALK',
  is_online BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on IP address for fast lookup
CREATE INDEX IF NOT EXISTS idx_players_ip ON players(ip_address);

-- Create index on nickname for fast duplicate check
CREATE INDEX IF NOT EXISTS idx_players_nickname ON players(nickname);

-- Chat messages table (optional, for persistent chat history)
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on player_id and timestamp for efficient queries
CREATE INDEX IF NOT EXISTS idx_chat_player_time ON chat_messages(player_id, created_at DESC);

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_players_updated_at
  BEFORE UPDATE ON players
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
