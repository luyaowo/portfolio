from main import ORDERS, detect_risk, app
from fastapi.testclient import TestClient

client = TestClient(app)

def test_order_102_risk():
    result = detect_risk(ORDERS["O-102"])
    assert len(result) == 3
    assert "设备故障" in result
    assert "物料短缺" in result

def test_order_101_no_risk():
    assert detect_risk(ORDERS["O-101"]) == []

def test_api():
    assert client.get("/orders/O-102").status_code == 200
    assert client.get("/orders/O-999").status_code == 404
    assert client.get("/orders/O-102/risks").json()["risk_count"] == 3
    assert client.get("/equipment/EQ-002/orders").json() == ["O-102", "O-103"]
    assert len(client.get("/risks/orders").json()) == 2
