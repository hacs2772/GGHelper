# 기록 읽는 작은 서버 (메이플 · 롤 · 주식 · AI). 열쇠는 .env 에서만 받아요
FROM node:22-alpine
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --no-fund --no-audit && mkdir /data && chown node /data
COPY server/*.mjs ./
COPY calc/lol.js calc/lolbook.js calc/maple.js calc/stock.js calc/play.js /app/calc/
USER node
EXPOSE 8080
CMD ["node", "index.mjs"]
