import Phaser from 'phaser';
import { Character, Position, MovementType, PlayerGrade, MapType } from '@metaverse/shared';
import { SocketManager } from '../SocketManager';

interface PlayerSprite extends Phaser.GameObjects.Sprite {
  playerId: string;
  nameText: Phaser.GameObjects.Text;
}

export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private playerNameText!: Phaser.GameObjects.Text;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private shiftKey!: Phaser.Input.Keyboard.Key;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private vKey!: Phaser.Input.Keyboard.Key;
  private socketManager!: SocketManager;
  private character!: Character;
  private otherPlayers: Map<string, PlayerSprite> = new Map();
  private currentMovementType: MovementType = MovementType.WALK;
  private moveSpeed = 200;
  private lastEmitTime = 0;
  private emitInterval = 50; // Emit position every 50ms

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // Get socket manager and character from registry
    this.socketManager = this.registry.get('socketManager') as SocketManager;
    this.character = this.registry.get('character') as Character;

    // Create map background
    this.createMap(this.character.mapType);

    // Create player sprite
    this.createPlayerSprite();

    // Setup input
    this.setupInput();

    // Setup socket listeners
    this.setupSocketListeners();

    // Setup camera
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.5);
  }

  private createMap(mapType: MapType) {
    const width = 2000;
    const height = 2000;

    let color: number;
    let pattern: string;

    switch (mapType) {
      case MapType.OFFICE:
        color = 0xcccccc;
        pattern = '🏢 사무실';
        this.createOfficeMap(width, height);
        break;
      case MapType.STARDEW:
        color = 0x7cb342;
        pattern = '🌾 스타듀밸리';
        this.createStardewMap(width, height);
        break;
      case MapType.TERRARIA:
        color = 0x5d4037;
        pattern = '⛏️ 테라리아';
        this.createTerrariaMap(width, height);
        break;
      case MapType.MAPLE:
        color = 0xff9800;
        pattern = '🍁 메이플스토리';
        this.createMapleMap(width, height);
        break;
      default:
        color = 0x333333;
        pattern = 'Unknown';
    }

    // Create simple background
    const bg = this.add.rectangle(width / 2, height / 2, width, height, color);

    // Add grid pattern
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x000000, 0.1);
    for (let x = 0; x < width; x += 50) {
      graphics.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 50) {
      graphics.lineBetween(0, y, width, y);
    }

    // Add map label
    this.add.text(width / 2, 50, pattern, {
      fontSize: '48px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Set world bounds
    this.physics.world.setBounds(0, 0, width, height);
  }

  private createOfficeMap(width: number, height: number) {
    // Add office furniture
    const furniture = this.add.graphics();
    furniture.fillStyle(0x8b4513, 1);

    // Desks
    for (let i = 0; i < 10; i++) {
      const x = 200 + (i % 5) * 300;
      const y = 200 + Math.floor(i / 5) * 300;
      furniture.fillRect(x, y, 100, 60);
    }
  }

  private createStardewMap(width: number, height: number) {
    // Add crops and trees
    const nature = this.add.graphics();

    // Trees
    nature.fillStyle(0x2e7d32, 1);
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(100, width - 100);
      const y = Phaser.Math.Between(100, height - 100);
      nature.fillCircle(x, y, 30);
    }

    // Crops
    nature.fillStyle(0xfdd835, 1);
    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(100, width - 100);
      const y = Phaser.Math.Between(100, height - 100);
      nature.fillRect(x, y, 20, 20);
    }
  }

  private createTerrariaMap(width: number, height: number) {
    // Add cave-like structures
    const cave = this.add.graphics();
    cave.fillStyle(0x3e2723, 1);

    // Platforms
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(100, width - 100);
      const y = Phaser.Math.Between(200, height - 200);
      cave.fillRect(x, y, 150, 20);
    }

    // Ore deposits
    cave.fillStyle(0xffa726, 1);
    for (let i = 0; i < 25; i++) {
      const x = Phaser.Math.Between(100, width - 100);
      const y = Phaser.Math.Between(100, height - 100);
      cave.fillCircle(x, y, 15);
    }
  }

  private createMapleMap(width: number, height: number) {
    // Add platforms (maple story style)
    const platforms = this.add.graphics();
    platforms.fillStyle(0xd84315, 1);

    // Horizontal platforms
    for (let i = 0; i < 12; i++) {
      const x = 100 + (i % 4) * 400;
      const y = 300 + Math.floor(i / 4) * 250;
      platforms.fillRect(x, y, 300, 20);
    }

    // Ladders
    platforms.lineStyle(5, 0x795548, 1);
    for (let i = 0; i < 8; i++) {
      const x = 250 + i * 250;
      platforms.lineBetween(x, 200, x, height - 200);
    }
  }

  private createPlayerSprite() {
    // Create player from sprite data
    const x = this.character.position.x;
    const y = this.character.position.y;

    // For now, create a simple colored rectangle as player
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x4ecdc4, 1);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture('player-sprite', 32, 32);
    graphics.destroy();

    this.player = this.physics.add.sprite(x, y, 'player-sprite');
    this.player.setCollideWorldBounds(true);

    // Add name tag
    this.playerNameText = this.add.text(x, y - 30, this.character.nickname, {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 5, y: 2 },
    });
    this.playerNameText.setOrigin(0.5);
  }

  private setupInput() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.vKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.V);
  }

  private setupSocketListeners() {
    // Handle other players joining
    this.socketManager.onPlayerJoined((player) => {
      this.addOtherPlayer(player);
    });

    // Handle other players leaving
    this.socketManager.onPlayerLeft((playerId) => {
      this.removeOtherPlayer(playerId);
    });

    // Handle other players moving
    this.socketManager.onPlayerMoved((playerId, position, movementType) => {
      this.updateOtherPlayer(playerId, position, movementType);
    });

    // Handle initial players list
    this.socketManager.onPlayersList((players) => {
      players.forEach((player) => {
        if (player.id !== this.character.id) {
          this.addOtherPlayer(player);
        }
      });
    });

    // Handle map changes
    this.socketManager.onMapChange((mapType) => {
      this.scene.restart();
      this.character.mapType = mapType;
    });
  }

  private addOtherPlayer(player: Character) {
    if (this.otherPlayers.has(player.id)) return;

    // Create sprite for other player
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xff6b6b, 1);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture(`player-${player.id}`, 32, 32);
    graphics.destroy();

    const sprite = this.add.sprite(player.position.x, player.position.y, `player-${player.id}`) as PlayerSprite;
    sprite.playerId = player.id;

    // Add name tag
    sprite.nameText = this.add.text(player.position.x, player.position.y - 30, player.nickname, {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 5, y: 2 },
    });
    sprite.nameText.setOrigin(0.5);

    this.otherPlayers.set(player.id, sprite);
  }

  private removeOtherPlayer(playerId: string) {
    const sprite = this.otherPlayers.get(playerId);
    if (sprite) {
      sprite.nameText.destroy();
      sprite.destroy();
      this.otherPlayers.delete(playerId);
    }
  }

  private updateOtherPlayer(playerId: string, position: Position, movementType: MovementType) {
    const sprite = this.otherPlayers.get(playerId);
    if (sprite) {
      // Smooth movement with tweens
      this.tweens.add({
        targets: sprite,
        x: position.x,
        y: position.y,
        duration: 100,
        ease: 'Linear',
      });

      this.tweens.add({
        targets: sprite.nameText,
        x: position.x,
        y: position.y - 30,
        duration: 100,
        ease: 'Linear',
      });
    }
  }

  update(time: number) {
    if (!this.player || !this.socketManager) return;

    // Handle movement
    let velocityX = 0;
    let velocityY = 0;

    // Determine movement type
    this.updateMovementType();

    // Calculate speed based on movement type
    const speed = this.getSpeedForMovementType(this.currentMovementType);

    // Handle input
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      velocityX = -speed;
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      velocityX = speed;
    }

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      velocityY = -speed;
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      velocityY = speed;
    }

    // Apply velocity
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(velocityX, velocityY);

    // Update name tag position
    this.playerNameText.setPosition(this.player.x, this.player.y - 30);

    // Emit position to server
    if (time - this.lastEmitTime > this.emitInterval) {
      if (velocityX !== 0 || velocityY !== 0) {
        this.socketManager.move(
          { x: this.player.x, y: this.player.y },
          this.currentMovementType
        );
      }
      this.lastEmitTime = time;
    }

    // Update other players' name tags
    this.otherPlayers.forEach((sprite) => {
      sprite.nameText.setPosition(sprite.x, sprite.y - 30);
    });
  }

  private updateMovementType() {
    const grade = this.character.grade;

    if (this.vKey.isDown && this.canUseMovementType(grade, MovementType.VEHICLE)) {
      this.currentMovementType = MovementType.VEHICLE;
    } else if (this.spaceKey.isDown && this.canUseMovementType(grade, MovementType.FLY)) {
      this.currentMovementType = MovementType.FLY;
    } else if (this.shiftKey.isDown && this.canUseMovementType(grade, MovementType.RUN)) {
      this.currentMovementType = MovementType.RUN;
    } else {
      this.currentMovementType = MovementType.WALK;
    }
  }

  private canUseMovementType(grade: PlayerGrade, movementType: MovementType): boolean {
    switch (grade) {
      case PlayerGrade.BASIC:
        return movementType === MovementType.WALK;
      case PlayerGrade.BRONZE:
        return movementType === MovementType.WALK || movementType === MovementType.RUN;
      case PlayerGrade.SILVER:
        return (
          movementType === MovementType.WALK ||
          movementType === MovementType.RUN ||
          movementType === MovementType.FLY
        );
      case PlayerGrade.GOLD:
      case PlayerGrade.ADMIN:
        return true;
      default:
        return false;
    }
  }

  private getSpeedForMovementType(movementType: MovementType): number {
    switch (movementType) {
      case MovementType.WALK:
        return 200;
      case MovementType.RUN:
        return 350;
      case MovementType.FLY:
        return 400;
      case MovementType.VEHICLE:
        return 500;
      default:
        return 200;
    }
  }
}
