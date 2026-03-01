FROM node:20-alpine AS base
RUN npm install -g pnpm turbo

FROM base AS builder
WORKDIR /app
COPY package.json pnpm-workspace.yaml turbo.json ./
COPY packages/ packages/
COPY apps/telegram-bot/ apps/telegram-bot/
RUN pnpm install --frozen-lockfile
RUN pnpm turbo run build --filter=@speakly/telegram-bot

FROM node:20-alpine AS runner
WORKDIR /app/apps/telegram-bot
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/apps/telegram-bot/dist ./dist
COPY --from=builder /app/apps/telegram-bot/package.json ./

EXPOSE 3002
CMD ["node", "dist/index.js"]
