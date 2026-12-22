FROM node:24-alpine

ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_PATH=/app/data/bounty.db

WORKDIR /app

# Keine Abhängigkeiten → kein npm install nötig.
COPY --chown=node:node package.json server.js index.html styles.css app.js theme.js sw.js manifest.webmanifest ./
COPY --chown=node:node assets ./assets

RUN mkdir -p /app/data && chown node:node /app/data

USER node
EXPOSE 3000
VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

CMD ["node", "--disable-warning=ExperimentalWarning", "server.js"]
