FROM node:18-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/server/package.json ./packages/server/

RUN pnpm install

COPY packages/shared ./packages/shared
COPY packages/server ./packages/server

EXPOSE 3000

CMD ["pnpm", "--filter", "@metaverse/server", "dev"]
