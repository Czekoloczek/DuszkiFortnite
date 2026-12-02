# PocketBase dla kont strony Duszki Czekoloczka. Wersja jest przypięta: przed podbiciem PB_VERSION przeczytaj listę zmian
# (https://github.com/pocketbase/pocketbase/releases), bo przed wersją 1.0 aktualizacje potrafią coś zmienić.
FROM alpine:3.22
ARG PB_VERSION=0.40.6
ARG TARGETARCH=amd64
RUN apk add --no-cache ca-certificates wget unzip \
 && cd /tmp \
 && wget -q "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" \
 && wget -q "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/checksums.txt" \
 && grep " pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip\$" checksums.txt | sha256sum -c - \
 && mkdir -p /pb \
 && unzip -q "pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" pocketbase -d /pb \
 && rm -f /tmp/*.zip /tmp/checksums.txt
EXPOSE 8090
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb/pb_data", "--migrationsDir=/pb/pb_migrations", "--automigrate=false"]
