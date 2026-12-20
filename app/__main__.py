import uvicorn

from app.config.config import PROJECT_ROOT, get_settings


if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "app.main:app",
        host=settings.backend_host,
        port=settings.backend_port,
        reload=True,
        reload_dirs=[str(PROJECT_ROOT / "app")],
    )
