# MinIO 官方历史镜像已下架，本机使用 Milvus 配套版本的官方源码构建。
FROM golang:1.22.12-alpine3.21 AS builder
RUN apk add --no-cache git ca-certificates
WORKDIR /src
RUN git clone --depth 1 --branch RELEASE.2024-05-28T17-19-04Z https://github.com/minio/minio.git . \
    && test "$(git rev-parse HEAD)" = "f79a4ef4d0dc3e6562cad0d1d1db674bc8c75531"
RUN mkdir -p /out \
    && flags="$(MINIO_RELEASE=RELEASE go run buildscripts/gen-ldflags.go 2024-05-28T17:19:04Z)" \
    && CGO_ENABLED=0 go build -mod=readonly -tags kqueue -trimpath -ldflags "$flags" -o /out/minio .

FROM alpine:3.22.2
RUN apk add --no-cache ca-certificates curl
COPY --from=builder /out/minio /usr/local/bin/minio
COPY --from=builder /src/LICENSE /src/CREDITS /usr/share/licenses/minio/
ENTRYPOINT ["/usr/local/bin/minio"]
CMD ["server", "/minio_data"]
