import re
from pathlib import Path

import yaml
from dotenv import dotenv_values


ROOT = Path(__file__).resolve().parents[1]


def test_compose_infrastructure_config():
    compose_text = (ROOT / "deployments/docker-compose.yml").read_text(encoding="utf-8")
    services = yaml.safe_load(compose_text)["services"]
    example_env = dotenv_values(ROOT / ".env.example", encoding="utf-8")

    assert set(services) == {"postgres", "redis", "milvus", "minio", "etcd"}
    for service in services.values():
        assert ":" in service["image"] and not service["image"].endswith(":latest")
        assert service["healthcheck"]["test"]
        assert service["volumes"]
        assert all(port.startswith("127.0.0.1:") for port in service.get("ports", []))

    assert "ports" not in services["minio"]
    assert "ports" not in services["etcd"]
    assert services["minio"]["pull_policy"] == "build"
    assert (ROOT / "deployments" / services["minio"]["build"]["context"] / "Dockerfile").is_file()
    assert services["milvus"]["depends_on"] == {
        "etcd": {"condition": "service_healthy"},
        "minio": {"condition": "service_healthy"},
    }
    assert set(re.findall(r"\$\{(\w+)", compose_text)) <= set(example_env)

    milvus_version = services["milvus"]["image"].rsplit(":v", 1)[1]
    requirements = (ROOT / "requirements.txt").read_text(encoding="utf-8")
    assert f"pymilvus=={milvus_version}" in requirements.splitlines()
