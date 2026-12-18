FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# better-sqlite3 везёт готовые бинарники, без флага npm начнёт собирать его из исходников.
RUN npm ci --ignore-scripts

FROM node:24-slim AS build
WORKDIR /app
ENV BUILD_STANDALONE=true NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 DATABASE_PATH=/data/app.db
# Владелец /data копируется в новый том, иначе пользователь node не сможет писать в базу.
RUN mkdir /data && chown node:node /data
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/server/database/migrations ./server/database/migrations
USER node
VOLUME /data
EXPOSE 3000
CMD ["node", "server.js"]
