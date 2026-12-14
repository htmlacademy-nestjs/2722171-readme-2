FROM node:26.13.0-bookworm-slim AS build

WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx nx build api-gateway --configuration=production

FROM node:26.13.0-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist/apps/api-gateway ./dist/apps/api-gateway
USER node
EXPOSE 3000
CMD ["node", "dist/apps/api-gateway/main.js"]
