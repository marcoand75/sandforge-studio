from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_and_version():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert "version" in r.json()

    v = client.get("/api/version")
    assert v.status_code == 200
    assert v.json()["name"] == "SandForge Studio"


def test_diagnostics_endpoint():
    r = client.get("/api/diagnostics")
    assert r.status_code == 200
    data = r.json()
    for key in ("version", "python", "platform", "gpu_name", "profile", "models_count", "llama_server_ready", "sand3d_venv_ready"):
        assert key in data


def test_projects_path_traversal_blocked():
    r = client.get("/api/projects/..%2F..%2Fetc/files/meta.json")
    assert r.status_code in (400, 404)
    d = client.delete("/api/projects/nonexistent-project-xyz")
    assert d.status_code == 404
