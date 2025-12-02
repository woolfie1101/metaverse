import express from 'express';
import multer from 'multer';
import { characterService } from '../services/characterService';
import { generateRandomSprite, convertPhotoToSprite } from '../services/spriteGenerator';
import { CreateCharacterRequest, CreateCharacterResponse } from '@metaverse/shared';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Get character by current IP
router.get('/me', async (req, res) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
    const character = await characterService.getCharacterByIp(ipAddress);

    if (!character) {
      return res.json({ success: true, character: null });
    }

    res.json({ success: true, character });
  } catch (error) {
    console.error('Error getting character:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create new character
router.post('/create', upload.single('photo'), async (req, res) => {
  try {
    const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
    const { nickname, useRandom } = req.body;

    if (!nickname || nickname.length < 2 || nickname.length > 20) {
      return res.status(400).json({
        success: false,
        error: 'Nickname must be between 2 and 20 characters',
      });
    }

    // Check if IP already has a character
    const existingCharacter = await characterService.getCharacterByIp(ipAddress);
    if (existingCharacter) {
      return res.status(400).json({
        success: false,
        error: 'IP address already has a character',
      });
    }

    // Check if nickname is taken
    const nicknameExists = await characterService.checkNicknameExists(nickname);
    if (nicknameExists) {
      return res.status(400).json({
        success: false,
        error: 'Nickname is already taken',
      });
    }

    // Generate sprite
    let spriteData: string;
    if (useRandom === 'true' || !req.file) {
      spriteData = await generateRandomSprite();
    } else {
      spriteData = await convertPhotoToSprite(req.file.buffer);
    }

    // Create character
    const character = await characterService.createCharacter(nickname, ipAddress, spriteData);

    const response: CreateCharacterResponse = {
      success: true,
      character,
    };

    res.json(response);
  } catch (error) {
    console.error('Error creating character:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Admin: Update player grade
router.post('/admin/update-grade', async (req, res) => {
  try {
    const { playerId, grade, adminToken } = req.body;

    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    await characterService.updateGrade(playerId, grade);

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating grade:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;
