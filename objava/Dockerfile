# Slika se pravi na računaru i prenosi na server.
# Javne vrijednosti (adresa, brojevi, indeksiranje) ulaze u stranice pri izradi, a tajne se daju kontejneru tek u radu.
FROM node:24-slim AS izrada
RUN npm install -g pnpm@12.26.0
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY astro.config.mjs tsconfig.json ./
COPY src src
COPY public public
ARG SAJT_ADRESA
ARG PUBLIC_WHATSAPP=
ARG PUBLIC_VIBER=
ARG INDEKSIRANJE=ne
ENV SAJT_ADRESA=$SAJT_ADRESA PUBLIC_WHATSAPP=$PUBLIC_WHATSAPP PUBLIC_VIBER=$PUBLIC_VIBER INDEKSIRANJE=$INDEKSIRANJE ASTRO_TELEMETRY_DISABLED=1
RUN pnpm build && pnpm prune --prod

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=izrada /app/package.json ./
COPY --from=izrada /app/node_modules node_modules
COPY --from=izrada /app/dist dist
USER node
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4321/privatnost').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "dist/server/entry.mjs"]
