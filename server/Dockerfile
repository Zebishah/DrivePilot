FROM node:22-bookworm-slim

WORKDIR /app

RUN npm install --global pnpm@10.33.0

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --chown=node:node src/ ./src/
COPY --chown=node:node index.js ./index.js

ENV NODE_ENV=production \
    PORT=10000 \
    RUN_API=true \
    RUN_WORKER=false

USER node

EXPOSE 10000

CMD ["pnpm", "run", "start:api"]
