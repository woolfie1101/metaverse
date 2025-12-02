# 🎮 메타버스 도트 게임

실시간 멀티플레이어 도트 스타일 메타버스 게임입니다. 웹 브라우저에서 캐릭터를 만들고, 다른 플레이어들과 함께 다양한 맵을 탐험하며, 채팅과 음성으로 소통할 수 있습니다.

## ✨ 주요 기능

### 캐릭터 시스템
- **IP 기반 자동 로그인**: 한 번 캐릭터를 만들면 같은 IP에서 자동 접속
- **캐릭터 생성 방식**:
  - 랜덤 도트 캐릭터 생성
  - 전신 사진 업로드 → 도트 스타일 변환
- **닉네임 시스템**: 중복 불가능한 고유 닉네임

### 게임플레이
- **4가지 테마 맵**:
  - 🏢 사무실: 업무 공간 느낌의 맵
  - 🌾 스타듀밸리: 농장과 자연 테마
  - ⛏️ 테라리아: 동굴과 광산 테마
  - 🍁 메이플스토리: 플랫폼 액션 테마

- **등급별 이동 시스템**:
  - **BASIC**: 걷기만 가능
  - **BRONZE**: 걷기 + 달리기
  - **SILVER**: 걷기 + 달리기 + 날기
  - **GOLD**: 모든 이동 방식 (걷기/달리기/날기/탈것)
  - **ADMIN**: 모든 기능

- **조작법**:
  - WASD 또는 방향키: 이동
  - Shift: 달리기 (BRONZE 이상)
  - Space: 날기 (SILVER 이상)
  - V: 탈것 타기 (GOLD 이상)

### 소셜 기능
- **실시간 멀티플레이어**: Socket.IO 기반 동기화
- **텍스트 채팅**: 같은 맵의 플레이어들과 실시간 채팅
- **음성 통신**: WebRTC 기반 근접 음성 채팅 (UI 구현됨, 시그널링 서버 추가 필요)

### 관리자 기능
- 플레이어 등급 관리 API
- 관리자 토큰 기반 인증

## 🏗️ 기술 스택

### Backend
- Node.js + Express + TypeScript
- PostgreSQL (유저/캐릭터 데이터)
- Redis (세션 관리)
- Socket.IO (실시간 통신)
- Sharp (이미지 처리)

### Frontend
- React + TypeScript
- Phaser.js (게임 엔진)
- Socket.IO Client
- Axios

### Infrastructure
- Docker + Docker Compose
- pnpm Workspace (Monorepo)

## 🚀 빠른 시작

### 필요 조건
- Node.js 18+
- pnpm 8+
- Docker & Docker Compose

### 설치 및 실행

1. **의존성 설치**
```bash
pnpm install
```

2. **환경 변수 설정**
```bash
# 서버 환경 변수
cp packages/server/.env.example packages/server/.env
# .env 파일을 열어 필요한 값들을 수정하세요
```

3. **Docker로 실행 (권장)**
```bash
docker-compose up
```

서비스가 시작되면:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

4. **또는 로컬에서 직접 실행**

PostgreSQL과 Redis를 먼저 실행한 후:

```bash
# 데이터베이스 스키마 적용
psql -h localhost -U postgres -d metaverse -f packages/server/src/db/schema.sql

# 개발 모드로 모든 패키지 실행
pnpm dev
```

## 📦 프로젝트 구조

```
metaverse/
├── packages/
│   ├── shared/          # 공통 타입 정의
│   │   └── src/
│   │       └── types.ts
│   ├── server/          # Express 백엔드
│   │   └── src/
│   │       ├── db/           # 데이터베이스
│   │       ├── routes/       # API 라우트
│   │       ├── services/     # 비즈니스 로직
│   │       ├── socket/       # Socket.IO 서버
│   │       └── index.ts
│   └── client/          # React 프론트엔드
│       └── src/
│           ├── components/   # React 컴포넌트
│           ├── game/         # Phaser 게임 로직
│           │   ├── scenes/   # 게임 씬
│           │   └── SocketManager.ts
│           └── App.tsx
├── docker-compose.yml
└── pnpm-workspace.yaml
```

## 🔧 개발

### 패키지별 명령어

```bash
# 전체 빌드
pnpm build

# 서버만 개발 모드 실행
pnpm --filter @metaverse/server dev

# 클라이언트만 개발 모드 실행
pnpm --filter @metaverse/client dev

# 전체 클린
pnpm clean
```

### API 엔드포인트

#### 캐릭터 관리
- `GET /api/character/me` - 현재 IP의 캐릭터 조회
- `POST /api/character/create` - 캐릭터 생성
  - Body: `{ nickname, useRandom, photo? }`

#### 관리자
- `POST /api/character/admin/update-grade` - 플레이어 등급 변경
  - Body: `{ playerId, grade, adminToken }`

#### 헬스체크
- `GET /health` - 서버 상태 확인

### Socket.IO 이벤트

#### Client → Server
- `player:move` - 플레이어 이동
- `player:changeMap` - 맵 변경
- `chat:send` - 채팅 메시지 전송

#### Server → Client
- `player:joined` - 플레이어 접속
- `player:left` - 플레이어 퇴장
- `player:moved` - 플레이어 이동
- `players:list` - 현재 맵의 플레이어 목록
- `chat:message` - 채팅 메시지 수신

## 🎨 커스터마이징

### 새로운 맵 추가

1. `packages/shared/src/types.ts`에 새 MapType 추가
2. `packages/client/src/game/scenes/GameScene.ts`에 맵 생성 로직 추가
3. UI에 맵 선택 버튼 추가

### 등급 시스템 수정

`packages/shared/src/types.ts`의 `PlayerGrade` enum을 수정하고,
`canUseMovementType` 함수의 로직을 업데이트하세요.

## 🔒 보안

- IP 기반 인증 사용 (프로덕션에서는 더 강력한 인증 필요)
- 관리자 API는 토큰 기반 인증
- 파일 업로드 크기 제한 (5MB)
- SQL Injection 방지 (Parameterized queries)

## 🚧 향후 개선 사항

### 우선순위 높음
- [ ] 완전한 WebRTC 시그널링 서버 구현
- [ ] 실제 도트 스프라이트 애니메이션 (걷기/달리기 등)
- [ ] 관리자 대시보드 웹 UI
- [ ] 사진→도트 변환 AI 모델 개선

### 추가 기능
- [ ] 아이템 시스템
- [ ] 인벤토리
- [ ] 친구 시스템
- [ ] 이모지/이모티콘
- [ ] 미니게임
- [ ] 프로필 커스터마이징
- [ ] 채팅 히스토리 저장
- [ ] 플레이어 차단 기능

### 성능 최적화
- [ ] 스프라이트 시트 사용
- [ ] 네트워크 대역폭 최적화
- [ ] 카메라 뷰포트 내 플레이어만 렌더링
- [ ] Redis를 활용한 캐싱

## 📄 라이선스

이 프로젝트는 MIT 라이선스로 제공됩니다.

## 🤝 기여

이슈와 풀 리퀘스트를 환영합니다!

## 💬 문의

문제가 발생하거나 질문이 있으시면 이슈를 등록해주세요.

---

**즐거운 게임 되세요! 🎮✨**
