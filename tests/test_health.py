from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_liveness():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "HealthMate"}


def test_readiness_ready():
    services = {"postgres": "ok", "redis": "ok", "milvus": "ok"}
    with patch("app.api.v1.endpoints.health.check_dependencies", AsyncMock(return_value=services)):
        response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready", "services": services}


def test_readiness_unavailable():
    services = {"postgres": "ok", "redis": "unavailable", "milvus": "ok"}
    with patch("app.api.v1.endpoints.health.check_dependencies", AsyncMock(return_value=services)):
        response = client.get("/api/v1/health/ready")
    assert response.status_code == 503
    assert response.json() == {"status": "unavailable", "services": services}
