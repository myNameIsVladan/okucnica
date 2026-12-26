#!/usr/bin/env bash
# Objava na server. Pokreće se SAMO uz Vladanovo „da“.
#   SERVER=korisnik@adresa SAJT_ADRESA=https://… bash objava/objavi.sh
# Preduslov na serveru: /opt/okucnica/.env (po .env.example), mreža „web“, Caddy blok i DNS.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SERVER:?Upiši SERVER=korisnik@adresa}"
: "${SAJT_ADRESA:?Upiši SAJT_ADRESA=https://…}"
CILJ=/opt/okucnica

[ -z "$(git status --porcelain)" ] || { echo "Ima nesačuvanih izmjena; prvo commit."; exit 1; }
VERZIJA=$(git rev-parse --short HEAD)
pnpm provjeri

export SAJT_ADRESA INDEKSIRANJE="${INDEKSIRANJE:-ne}" PUBLIC_WHATSAPP="${PUBLIC_WHATSAPP:-}" PUBLIC_VIBER="${PUBLIC_VIBER:-}"
pnpm build
# Na server idu samo izgrađen sajt i spisak paketa; pakovanje dobija niži prioritet i ograničenu memoriju.
tar -czf - package.json pnpm-lock.yaml dist -C objava Dockerfile | ssh "$SERVER" "docker build --memory 700m --cpu-shares 256 -t okucnica:$VERZIJA -"
ssh "$SERVER" "mkdir -p $CILJ"
scp objava/docker-compose.yml "$SERVER:$CILJ/"

# Prethodna verzija se pamti za povratak.
ssh "$SERVER" "cd $CILJ && (cat .verzija 2>/dev/null > .prethodna || true) && echo $VERZIJA > .verzija && VERZIJA=$VERZIJA docker compose up -d && sleep 10 && docker compose ps"

cat <<PORUKA
Objavljeno: $VERZIJA
Povratak:   ssh $SERVER 'cd $CILJ && VERZIJA=\$(cat .prethodna) docker compose up -d'
Provjeri sajt i odmah zatim portfolio.
PORUKA
