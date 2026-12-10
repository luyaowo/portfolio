from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Manufacturing Ontology Service", version="0.1.0")

class Order(BaseModel):
    order_id: str
    equipment_id: str
    remaining_days: int
    progress: float = Field(ge=0, le=100)
    equipment_fault: bool
    material_shortage: int = Field(ge=0)

ORDERS = {
    "O-101": Order(order_id="O-101", equipment_id="EQ-001", remaining_days=5, progress=80, equipment_fault=False, material_shortage=0),
    "O-102": Order(order_id="O-102", equipment_id="EQ-002", remaining_days=2, progress=45, equipment_fault=True, material_shortage=35),
    "O-103": Order(order_id="O-103", equipment_id="EQ-002", remaining_days=1, progress=30, equipment_fault=True, material_shortage=0),
}

def detect_risk(order: Order):
    risks = []
    if order.remaining_days <= 2 and order.progress < 50:
        risks.append("临期低进度")
    if order.equipment_fault:
        risks.append("设备故障")
    if order.material_shortage > 0:
        risks.append("物料短缺")
    return risks

def get_order_object(order_id: str) -> Order:
    order = ORDERS.get(order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="订单不存在")
    return order

@app.get("/orders/{order_id}", response_model=Order)
def get_order(order_id: str):
    return get_order_object(order_id)

@app.get("/orders/{order_id}/risks")
def get_order_risks(order_id: str):
    order = get_order_object(order_id)
    risks = detect_risk(order)
    return {"order_id": order.order_id, "risk_count": len(risks), "risks": risks}

@app.get("/equipment/{equipment_id}/orders")
def get_related_orders(equipment_id: str):
    return [order.order_id for order in ORDERS.values() if order.equipment_id == equipment_id]

@app.get("/risks/orders")
def scan_order_risks():
    results = []
    for order in ORDERS.values():
        risks = detect_risk(order)
        if risks:
            results.append({"order_id": order.order_id, "risks": risks})
    return results
