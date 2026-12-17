FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
COPY packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
RUN pnpm --filter @expim/backend deploy --legacy --prod /server
FROM node:22-bookworm-slim
WORKDIR /app/backend
COPY --from=build /server ./
COPY --from=build /app/apps/frontend/dist ../frontend/dist
USER node
CMD ["node","dist/main.js"]
