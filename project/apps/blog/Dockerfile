FROM node:26.13.0-bookworm-slim AS build

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate --schema apps/blog/prisma/schema.prisma
RUN npx nx build blog --configuration=production

FROM node:26.13.0-bookworm-slim AS runtime

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist/apps/blog ./dist/apps/blog
COPY --from=build /workspace/apps/blog/prisma ./prisma
USER node
EXPOSE 3002
CMD ["node", "dist/apps/blog/main.js"]
