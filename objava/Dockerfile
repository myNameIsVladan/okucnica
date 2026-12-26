# Sajt se izgradi na računaru (`pnpm build`), a na serveru se samo spakuje: izgradnja bi opteretila ostale sajtove.
FROM node:24-slim
RUN npm install -g pnpm@12.26.0
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY dist dist
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
USER node
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4321/privatnost').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "dist/server/entry.mjs"]
