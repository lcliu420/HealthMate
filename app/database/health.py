import asyncio
from collections.abc import Awaitable, Callable

from sqlalchemy import text

from app.config.config import Settings
from app.database.clients import create_milvus_client, create_redis_client
from app.database.session import create_postgres_engine


async def check_postgres(settings: Settings) -> None:
    engine = create_postgres_engine(settings)
    try:
        async with engine.connect() as connection:
            await connection.execute(text("SELECT 1"))
    finally:
        await engine.dispose()


async def check_redis(settings: Settings) -> None:
    async with create_redis_client(settings) as client:
        await client.ping()


async def check_milvus(settings: Settings) -> None:
    def probe() -> None:
        client = create_milvus_client(settings)
        try:
            client.list_collections(timeout=settings.connection_timeout)
        finally:
            client.close()

    await asyncio.to_thread(probe)


async def check_dependencies(settings: Settings) -> dict[str, str]:
    async def check(probe: Callable[[Settings], Awaitable[None]]) -> str:
        try:
            await asyncio.wait_for(probe(settings), timeout=settings.connection_timeout)
        except Exception:
            return "unavailable"
        return "ok"

    postgres, redis, milvus = await asyncio.gather(
        check(check_postgres), check(check_redis), check(check_milvus)
    )
    return {"postgres": postgres, "redis": redis, "milvus": milvus}
