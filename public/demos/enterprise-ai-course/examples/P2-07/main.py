from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command

# 1. 模拟权威业务数据（单进程教学）
EQUIPMENT = {
    "EQ-001": {"status": "RUNNING", "version": 5},
    "EQ-002": {"status": "FAULT", "version": 17},
}
WORK_ORDERS = {}

# 2. 共享状态
class State(TypedDict, total=False):
    task_id: str
    equipment_id: str
    equipment_status: str
    object_version: int
    risks: list[str]
    approved: bool
    result: str

# 3. 执行节点
def query_equipment(state: State):
    device = EQUIPMENT.get(state["equipment_id"])
    if device is None:
        return {"equipment_status": "NOT_FOUND", "result": "设备不存在"}
    return {"equipment_status": device["status"], "object_version": device["version"]}


def detect_risk(state: State):
    if state["equipment_status"] == "FAULT":
        return {"risks": ["设备故障"]}
    return {"risks": []}


def review(state: State):
    approved = interrupt({
        "task_id": state["task_id"],
        "equipment_id": state["equipment_id"],
        "object_version": state["object_version"],
        "action": "create_maintenance_order",
        "question": "是否批准创建维修工单？"
    })
    # 教学环境只接受布尔值 true
    return {"approved": approved is True}


def reject(state: State):
    return {"result": "审批未通过，未创建工单"}


def execute_action(state: State):
    if state.get("approved") is not True:
        return {"result": "未获得审批，拒绝执行"}
    equipment_id = state["equipment_id"]
    key = state["task_id"]
    expected_version = state["object_version"]
    # 同一幂等键必须绑定相同业务参数
    if key in WORK_ORDERS:
        previous = WORK_ORDERS[key]
        if (previous["equipment_id"] != equipment_id
                or previous["version"] != expected_version):
            return {"result": "409：幂等键参数冲突"}
        return {"result": f"已存在工单：{previous['id']}"}
    # 执行前重新查询最新业务状态
    device = EQUIPMENT.get(equipment_id)
    if (device is None or device["status"] != "FAULT"
            or device["version"] != expected_version):
        return {"result": "409：业务状态或版本冲突"}
    # 防止同一故障周期创建重复工单
    for existing in WORK_ORDERS.values():
        if (existing["equipment_id"] == equipment_id
                and existing["version"] == expected_version):
            return {"result": "409：已有相关工单"}
    work_order_id = f"WO-{len(WORK_ORDERS) + 1:03d}"
    WORK_ORDERS[key] = {"id": work_order_id,
                        "equipment_id": equipment_id,
                        "version": expected_version}
    return {"result": f"模拟创建成功：{work_order_id}"}

# 4. 条件路由
def route_risk(state: State):
    return "review" if state["risks"] else END


def route_approval(state: State):
    return "execute" if state["approved"] else "reject"

# 5. 构建执行图
builder = StateGraph(State)
builder.add_node("query", query_equipment)
builder.add_node("detect", detect_risk)
builder.add_node("review", review)
builder.add_node("reject", reject)
builder.add_node("execute", execute_action)
builder.add_edge(START, "query")
builder.add_edge("query", "detect")
builder.add_conditional_edges("detect", route_risk, {"review": "review", END: END})
builder.add_conditional_edges("review", route_approval, {"execute": "execute", "reject": "reject"})
builder.add_edge("execute", END)
builder.add_edge("reject", END)
app = builder.compile(checkpointer=InMemorySaver())

# 6. 启动任务并恢复审批
if __name__ == "__main__":
    config = {"configurable": {"thread_id": "INC-001"}}
    result = app.invoke({"task_id": "INC-001", "equipment_id": "EQ-002",
                         "result": "未执行业务操作"}, config)
    print("首次运行：", result)
    # 模拟授权人员批准
    result = app.invoke(Command(resume=True), config)
    print("恢复运行：", result)
