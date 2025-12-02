import sharp from 'sharp';

const SPRITE_WIDTH = 32;
const SPRITE_HEIGHT = 32;

// 랜덤 도트 캐릭터 생성기
export async function generateRandomSprite(): Promise<string> {
  const colors = [
    { r: 255, g: 107, b: 107 }, // Red
    { r: 78, g: 205, b: 196 },  // Cyan
    { r: 255, g: 193, b: 7 },   // Yellow
    { r: 199, g: 146, b: 234 }, // Purple
    { r: 108, g: 92, b: 231 },  // Blue
    { r: 255, g: 159, b: 64 },  // Orange
  ];

  const color = colors[Math.floor(Math.random() * colors.length)];

  // 간단한 도트 캐릭터 패턴 (32x32)
  const width = SPRITE_WIDTH;
  const height = SPRITE_HEIGHT;
  const channels = 4; // RGBA
  const buffer = Buffer.alloc(width * height * channels);

  // 투명 배경
  for (let i = 0; i < buffer.length; i += 4) {
    buffer[i] = 0;     // R
    buffer[i + 1] = 0; // G
    buffer[i + 2] = 0; // B
    buffer[i + 3] = 0; // A (transparent)
  }

  // 간단한 사람 형태 그리기
  const setPixel = (x: number, y: number, r: number, g: number, b: number, a: number = 255) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const index = (y * width + x) * channels;
    buffer[index] = r;
    buffer[index + 1] = g;
    buffer[index + 2] = b;
    buffer[index + 3] = a;
  };

  // 머리 (4x4)
  for (let y = 8; y < 12; y++) {
    for (let x = 14; x < 18; x++) {
      setPixel(x, y, color.r, color.g, color.b);
    }
  }

  // 몸통 (4x6)
  for (let y = 12; y < 18; y++) {
    for (let x = 14; x < 18; x++) {
      setPixel(x, y, color.r * 0.8, color.g * 0.8, color.b * 0.8);
    }
  }

  // 팔 (좌우 각 2x5)
  for (let y = 13; y < 18; y++) {
    setPixel(12, y, color.r * 0.8, color.g * 0.8, color.b * 0.8);
    setPixel(13, y, color.r * 0.8, color.g * 0.8, color.b * 0.8);
    setPixel(18, y, color.r * 0.8, color.g * 0.8, color.b * 0.8);
    setPixel(19, y, color.r * 0.8, color.g * 0.8, color.b * 0.8);
  }

  // 다리 (좌우 각 2x6)
  for (let y = 18; y < 24; y++) {
    setPixel(14, y, color.r * 0.6, color.g * 0.6, color.b * 0.6);
    setPixel(15, y, color.r * 0.6, color.g * 0.6, color.b * 0.6);
    setPixel(16, y, color.r * 0.6, color.g * 0.6, color.b * 0.6);
    setPixel(17, y, color.r * 0.6, color.g * 0.6, color.b * 0.6);
  }

  // Buffer를 PNG로 변환
  const image = await sharp(buffer, {
    raw: {
      width,
      height,
      channels,
    },
  })
    .png()
    .toBuffer();

  return `data:image/png;base64,${image.toString('base64')}`;
}

// 업로드된 사진을 도트 스타일로 변환
export async function convertPhotoToSprite(photoBuffer: Buffer): Promise<string> {
  // 이미지를 32x32로 축소하고 픽셀화
  const image = await sharp(photoBuffer)
    .resize(SPRITE_WIDTH, SPRITE_HEIGHT, {
      fit: 'cover',
      kernel: sharp.kernel.nearest, // 픽셀화 효과
    })
    .png()
    .toBuffer();

  return `data:image/png;base64,${image.toString('base64')}`;
}
