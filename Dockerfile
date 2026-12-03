FROM mongo:7.0 AS wlua-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    autoconf build-essential ca-certificates git libssl-dev && \
    rm -rf /var/lib/apt/lists/*

COPY install.sh /install.sh
RUN sh /install.sh -j"$(nproc)" && wlua version

FROM node:22-bookworm-slim AS web-builder

WORKDIR /build/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run lint && npm run build && npm run typecheck

FROM mongo:7.0

LABEL maintainer="im.hanxi@gmail.com"
LABEL version="0.1"
LABEL description="This is Docker Image for skynet-admin"

COPY --from=wlua-builder /usr/local/wlua /usr/local/wlua
COPY --from=wlua-builder /usr/local/bin/wlua /usr/local/bin/wlua

WORKDIR /skynet-admin
COPY app/ ./app/
COPY conf/ ./conf/
COPY entrypoint.sh ./
COPY --from=web-builder /build/web/dist/ ./web/dist/

ENTRYPOINT ["bash", "entrypoint.sh"]

EXPOSE 2788
