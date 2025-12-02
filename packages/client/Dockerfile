FROM node:18-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/client/package.json ./packages/client/

RUN pnpm install

COPY packages/shared ./packages/shared
COPY packages/client ./packages/client

EXPOSE 5173

CMD ["pnpm", "--filter", "@metaverse/client", "dev"]
