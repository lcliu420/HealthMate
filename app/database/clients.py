from pymilvus import MilvusClient
from redis.asyncio import Redis

from app.config.config import Settings


def create_redis_client(settings: Settings) -> Redis:
    return Redis(
        host=settings.redis_host,
        port=settings.redis_port,
        password=settings.redis_password.get_secret_value() or None,
        socket_connect_timeout=settings.connection_timeout,
        socket_timeout=settings.connection_timeout,
    )


def create_milvus_client(settings: Settings) -> MilvusClient:
    return MilvusClient(
        uri=f"http://{settings.milvus_host}:{settings.milvus_port}",
        timeout=settings.connection_timeout,
    )
