FROM node:26.13.0-bookworm-slim AS build

WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx nx build users --configuration=production

FROM node:26.13.0-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist/apps/users ./dist/apps/users
USER node
EXPOSE 3001
CMD ["node", "dist/apps/users/main.js"]
