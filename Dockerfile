FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public
COPY --chown=node:node scripts ./scripts
RUN mkdir -p /app/.data && chown node:node /app/.data
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8000 DB_PATH=/app/.data/iftarbalance.sqlite
VOLUME ["/app/.data"]
EXPOSE 8000
CMD ["node", "src/server.mjs"]
