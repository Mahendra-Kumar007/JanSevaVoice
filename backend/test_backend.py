import sys
import os
import tempfile

# Use a throw-away SQLite file so this smoke test never touches the real complaints.db
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["DATABASE_URL"] = "sqlite:///" + _tmp.name.replace("\\", "/")

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200, f"Health check failed: {response.text}"
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
    print("PASS: /health endpoint works as expected")


def test_create_and_get_complaint():
    payload = {
        "citizen_name": "Ramesh Patel",
        "category": "Water Supply",
        "description": "Severe pipeline leakage at Sector 4 corner since yesterday morning.",
        "location": "Sector 4, Main Market Road, Ward 8"
    }

    # 1. Create complaint
    create_res = client.post("/complaints", json=payload)
    assert create_res.status_code == 201, f"Create failed: {create_res.text}"
    created_data = create_res.json()

    assert "id" in created_data
    assert "reference_id" in created_data
    assert created_data["reference_id"].startswith("JSV-")
    assert created_data["citizen_name"] == "Ramesh Patel"
    assert created_data["category"] == "Water Supply"
    assert created_data["location"] == "Sector 4, Main Market Road, Ward 8"
    assert created_data["status"] == "Draft"
    assert "created_at" in created_data
    ref_id = created_data["reference_id"]
    print(f"PASS: Created complaint with reference ID: {ref_id}")

    # 2. Get complaints list
    list_res = client.get("/complaints")
    assert list_res.status_code == 200, f"List failed: {list_res.text}"
    complaints = list_res.json()
    assert len(complaints) > 0

    found = any(c["reference_id"] == ref_id for c in complaints)
    assert found, "Created complaint was not found in GET /complaints"
    print(f"PASS: /complaints returns recorded complaint list correctly (total: {len(complaints)})")


def test_invalid_category():
    payload = {
        "citizen_name": "Anita Roy",
        "category": "InvalidCategory123",
        "description": "Test description",
        "location": "Test location"
    }
    res = client.post("/complaints", json=payload)
    assert res.status_code == 422, "Should reject invalid category with 422 Unprocessable Entity"
    print("PASS: Correctly rejected invalid category with 422")


if __name__ == "__main__":
    test_health()
    test_create_and_get_complaint()
    test_invalid_category()
    print("\nALL BACKEND TESTS PASSED SUCCESSFULLY!")
