FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_DISCORD_INVITE
RUN npm run build && mkdir -p /app/.data && chown -R node:node /app/.data /app/.next
ENV NODE_ENV=production
USER node
EXPOSE 3210
CMD ["node_modules/.bin/next","start","-H","0.0.0.0","-p","3210"]
