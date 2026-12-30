FROM node:24-bookworm-slim
WORKDIR /opt/mergebase/frontend
ENV NODE_ENV=production
COPY --chown=node:node frontend/package.json frontend/operations.json ./
COPY --chown=node:node frontend/server ./server
COPY --chown=node:node frontend/node_modules ./node_modules
COPY --chown=node:node frontend/.next ./.next
COPY --chown=node:node frontend/public ./public
USER node
EXPOSE 8443
CMD ["node","server/release.mjs"]
