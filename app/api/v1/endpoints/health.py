from fastapi import APIRouter, Depends, Response
from fastapi import status as http_status

from app.config.config import Settings, get_settings
from app.database.health import check_dependencies


router = APIRouter(tags=["健康检查"])


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "HealthMate"}


@router.get("/health/ready")
async def readiness(
    response: Response, settings: Settings = Depends(get_settings)
) -> dict:
    services = await check_dependencies(settings)
    ready = all(value == "ok" for value in services.values())
    if not ready:
        response.status_code = http_status.HTTP_503_SERVICE_UNAVAILABLE
    return {"status": "ready" if ready else "unavailable", "services": services}
