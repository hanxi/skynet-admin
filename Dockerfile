FROM mongo:7.0 AS wlua-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    autoconf build-essential ca-certificates git libssl-dev && \
    rm -rf /var/lib/apt/lists/*

COPY install.sh /install.sh
RUN sh /install.sh -j"$(nproc)" && wlua version

FROM mongo:7.0

LABEL maintainer="im.hanxi@gmail.com"
LABEL version="0.1"
LABEL description="This is Docker Image for skynet-admin"

COPY --from=wlua-builder /usr/local/wlua /usr/local/wlua
COPY --from=wlua-builder /usr/local/bin/wlua /usr/local/bin/wlua

WORKDIR /skynet-admin
COPY . .

ENTRYPOINT ["bash", "entrypoint.sh"]

EXPOSE 2788
