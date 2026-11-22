# syntax=docker/dockerfile:1

# ---------------------------------------------------------------- deps
FROM node:24.22.3-alpine AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# ---------------------------------------------------------------- dev
FROM deps AS dev
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "3000"]

# ---------------------------------------------------------------- build
# Quality gate: formatting, lint, types and design tokens must pass.
FROM deps AS build
COPY . .
RUN npm run verify && npm run build

# ---------------------------------------------------------------- runtime
FROM nginxinc/nginx-unprivileged:1.30.6-alpine AS runtime
COPY --chown=nginx:nginx nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/out /usr/share/nginx/html
EXPOSE 8080
