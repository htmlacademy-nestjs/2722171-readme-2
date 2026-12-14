FROM node:26.13.0-bookworm-slim AS build

WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx nx build file-vault --configuration=production

FROM node:26.13.0-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist/apps/file-vault ./dist/apps/file-vault
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
EXPOSE 3003
CMD ["node", "dist/apps/file-vault/main.js"]
