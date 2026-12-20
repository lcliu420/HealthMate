from app.config.config import Settings
from app.database.session import create_postgres_engine


def test_settings_precedence_and_database_url(tmp_path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        "POSTGRES_PORT=15432\nPOSTGRES_PASSWORD='local@pass#123'\n", encoding="utf-8"
    )
    monkeypatch.delenv("POSTGRES_PASSWORD", raising=False)
    monkeypatch.setenv("POSTGRES_PORT", "25432")
    settings = Settings(_env_file=env_file)

    assert settings.postgres_port == 25432
    assert settings.milvus_port == 19530
    engine = create_postgres_engine(settings)
    assert engine.url.password == "local@pass#123"
    assert engine.url.port == 25432
