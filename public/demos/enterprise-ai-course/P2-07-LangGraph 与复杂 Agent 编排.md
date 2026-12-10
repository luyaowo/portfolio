# P2-07｜LangGraph 与复杂 Agent 编排

> 从固定工作流走向可控的动态智能体

前六课已经覆盖业务对象建模、数据集成、后端服务、主动异常检测、复杂关系查询和专业知识求解。但当业务任务无法提前确定完整执行路径时，Agent 如何自主选择下一步操作，同时保证整个过程可控、可恢复、可追踪？这正是 LangGraph 值得学习的原因。

已有售后维修智能体约 107 个节点、8 个模型节点及 25 个维修单业务状态。当分支不断增加、用户频繁插问、任务需要暂停恢复时，编排复杂度也随之增加。本节重点结合 Dify 实践理解代码级编排，不必从零开始重新认识 Agent。

![从业务能力建设进入复杂任务编排](assets/P2-07/01-roadmap.svg)

学习目标：掌握 State、Node、Edge、Reducer、Checkpoint、Interrupt，理解动态任务分派和多智能体，并能够判断企业什么时候继续使用 Dify、什么时候引入代码级 Agent 编排。

## 一、LangGraph 到底是什么？

LangGraph 是用于构建有状态、可长时间运行的 Agent 和工作流的开源编排框架。开发者能够将确定性代码、业务工具与大模型驱动的任务组织在同一个执行图中，并使用状态持久化、流式输出和人工介入等机制。

| 关键词 | 核心含义 |
|---|---|
| Graph | 用节点及连接关系描述任务执行结构 |
| State | 保存任务执行过程中共享的状态数据 |
| Runtime | 负责调度节点、管理执行过程及状态更新 |

LangGraph 不是大模型、图数据库或知识库，主要负责组织各种能力，让它们按照合理执行路径协同工作。

![LangGraph 在企业 AI 架构中的位置](assets/P2-07/02-position.svg)

它是任务执行控制系统，实际业务事实、数据库查询、审批结果及业务操作仍由企业后端服务提供。

### LangChain、LangGraph、LangSmith 的关系

| 技术 | 主要职责 |
|---|---|
| LangChain | 模型、工具、检索及较高层的 Agent 开发抽象 |
| LangGraph | 更底层的有状态任务编排与执行 |
| LangSmith | 调试、调用链追踪、评测及相关部署能力 |

属于同一技术生态，不要求同时引入三者。LangGraph 可独立构建不调用任何模型的确定性工作流。

## 二、Workflow 与 Agent 的本质区别

**Workflow · 预定义工作流：**任务主要沿开发者事先设计的路径执行。

![预定义工作流](assets/P2-07/03-workflow.svg)

**Agent · 动态工具调用：**模型根据目标、现有证据及工具结果，在允许范围内决定下一步。

![动态工具调用](assets/P2-07/04-agent-loop.svg)

工作流路径主要由程序预先确定，Agent 能动态组织任务及工具调用，两种模式可以混合使用。不要误解为 Workflow 只能线性执行、Agent 可以无限自由执行、LangGraph 只能开发 Agent、Dify 只能开发固定工作流。Dify 同样支持条件分支、循环、迭代及 Agent 节点；LangGraph 也能实现完全固定的确定性工作流。区别在于编排控制粒度、工程实现方式及状态管理灵活性。

### 企业级项目通常采用混合模式

| 业务环节 | 适合的模式 |
|---|---|
| 判断用户想做什么 | LLM 意图理解 |
| 校验设备及维修申请资格 | 固定规则 |
| 回答开放性的售后问题 | RAG / Agent |
| 处理用户在流程中的插问 | 动态路由 |
| 计算押金及维修费用 | 确定性业务服务 |
| 提交维修申请 | 受控工作流 |
| 提交失败后的补偿与恢复 | 工程状态机 |

**不确定的环节交给 AI，确定的业务约束交给代码。**

## 三、DAG、Graph 与循环执行

DAG（Directed Acyclic Graph）是有向无环图，关系具有方向，且不存在沿边最终回到自身的循环。

![DAG · 适合预定义依赖与并行任务](assets/P2-07/05-dag.svg)

![Cyclic Graph · 支持迭代与反馈](assets/P2-07/06-cyclic.svg)

LangGraph 支持有环执行结构。Agent 第一次查询 ERP 发现信息不足，可以返回分析节点，再查询 MES、WMS 或知识库，然后继续判断是否需要补充证据。循环必须具有结束条件：达到目标、超过预算、证据无法继续补充或需要人工介入。

| 图类型 | 节点代表什么 | 边代表什么 |
|---|---|---|
| 知识图谱 | 设备、任务、订单等实体 | 实体间业务关系 |
| LangGraph | 查询、计算、分析等执行单元 | 任务执行路径 |

一个用于表达业务世界，一个用于控制如何完成任务。

## 四、LangGraph 的核心组成：State、Node、Edge

![StateGraph · 有状态执行图](assets/P2-07/07-stategraph.svg)

### 1. State —— 共享任务状态

State 保存各节点需要共享的数据。例如设备故障分析任务：

```python
from typing import TypedDict

class AgentState(TypedDict):
    equipment_id: str
    equipment_status: str
    related_orders: list[str]
    risk_signals: list[str]
    approval_status: str
    action_result: str
```

一次执行中的 State：

```json
{
  "equipment_id": "EQ-002",
  "equipment_status": "FAULT",
  "related_orders": ["O-102", "O-103"],
  "risk_signals": ["设备故障", "订单临期"],
  "approval_status": "pending",
  "action_result": ""
}
```

可以与 Dify 会话变量类比，两者都保存执行所需信息，但作用域和生命周期并不完全相同。TypedDict 主要用于类型声明，不会自动严格校验运行时输入。外部 API 数据仍需 Pydantic 或业务代码验证。

### 2. Node —— 执行节点

Node 通常是执行特定任务的函数，读取 State 并返回需要更新的字段。

```python
def query_equipment(state: AgentState):
    equipment_id = state["equipment_id"]
    # 教学模拟：实际应调用设备查询 API
    return {"equipment_status": "FAULT"}
```

| 节点类型 | 作用 |
|---|---|
| LLM Node | 意图理解、分析及生成 |
| API Node | 调用企业业务接口 |
| Rule Node | 执行确定性业务规则 |
| Retrieval Node | 调用 RAG 或 KAG |
| Graph Query Node | 查询业务对象关系 |
| Human Review Node | 等待人工输入或审批 |
| Action Node | 调用受控业务操作 |

不需要每种业务节点都具有特殊框架类型，很多节点只是普通 Python 函数。

### 3. Edge —— 执行路径

```python
builder.add_edge("query_equipment", "detect_risk")

def route_by_risk(state: AgentState):
    if state["risk_signals"]:
        return "analyze"
    return "finish"
```

固定连接定义下一个节点；条件路由根据实际业务数据决定是否进入分析。

### 交互实验 01：观察 State 如何在节点之间传递

[打开离线交互实验](interactive/P2-07/state7.html)

分别选择正常设备 EQ-001 和故障设备 EQ-002，逐节点观察 State 增加的数据。正常分支跳过模型分析。State 保存事实，Node 实现操作，Edge 控制路径。

## 五、Reducer：多个节点如何更新同一个 State？

MES 返回设备故障，ERP 返回订单临期，WMS 返回物料短缺。三个并行节点都要写入 evidence 字段，数据应覆盖还是追加？Reducer（状态合并函数）解决这个问题。

![Fan-out / Fan-in · 并行执行与状态合并](assets/P2-07/08-reducer.svg)

通过 Annotated 为 State 字段指定合并函数：

```python
import operator
from typing import Annotated, TypedDict

class AgentState(TypedDict):
    equipment_id: str
    evidence: Annotated[list[str], operator.add]
```

没有 Reducer 时一般采用覆盖更新；多个并行节点同一步同时写入同一个没有 Reducer 的字段，可能触发并发更新错误，而不是最后一个节点简单覆盖前者。

### 交互实验 02：State 合并策略

[打开离线交互实验](interactive/P2-07/reducer7.html)

尝试默认覆盖、列表追加和自定义去重，切换重复证据。真实并行结果顺序不是业务顺序，正式去重需要来源 ID、记录版本及业务标识。Reducer 关注任务状态合并，事件去重则防止重复业务事件导致错误处理。

## 六、Conditional Edge、Command 与 Send

| 机制 | 核心用途 | 制造业示例 |
|---|---|---|
| Edge | 固定连接 | 查询设备后执行规则 |
| Conditional Edge | 根据状态选择路径 | 有异常才调用模型 |
| Command | 更新状态并指定后续节点 | 证据不足时更新调查记录并继续查询 |
| Send | 动态分派任务 | 为每个受影响订单启动独立分析任务 |

根据任务复杂度选择，不需要全部采用。

### 1. Conditional Edge：条件路由

```python
builder.add_conditional_edges(
    "detect_risk", route_by_risk,
    {"analyze": "analyze", "finish": "finish"}
)
```

路由函数读取 State，选择下一个节点。

### 2. Command：状态更新与路由合并

```python
from langgraph.types import Command

def review_evidence(state):
    if not state["evidence"]:
        return Command(update={"status": "need_more_data"}, goto="retrieve")
    return Command(update={"status": "ready"}, goto="analyze")
```

使用 Command(goto=...) 时，应避免给同一节点配置不期望的静态出边，以免额外节点也被调度。

### 3. Send：根据任务数量动态分派

一次设备故障可能影响两个订单，也可能影响二十个订单。无需提前绘制二十个分支，可以根据运行时结果动态生成任务。

![Send · 动态分发](assets/P2-07/09-send.svg)

```python
from langgraph.types import Send

def dispatch_orders(state):
    return [Send("analyze_order", {"order_id": order_id})
            for order_id in state["related_orders"]]
```

适用于 Map-Reduce 型任务。生产环境应限制批次规模、并发数、接口速率及模型调用预算。

## 七、Agent 循环：ReAct 与动态工具调用

ReAct（Reasoning and Acting）将推理与行动结合；企业应用可将其理解为反复获取信息、选择工具、观察结果及判断下一步的执行循环。

![Agent Tool Loop · 工具调用闭环](assets/P2-07/10-react.svg)

核心不是展示模型内部思考过程，而是观察、控制和记录工具选择、输入及真实结果。调查 EQ-002 故障影响时，可能先查询设备、追踪订单，发现临期后再查库存、备用产能、维修知识；单纯设备状态查询则不必执行这么多步骤。

### 交互实验 03：Agent 动态调查与执行预算

[打开离线交互实验](interactive/P2-07/loop7.html)

调整最大工具调用次数，模拟 WMS 不可用，观察预算耗尽或证据缺失如何降级。实验为预设调用顺序，不是真实模型规划。正式 Agent 应采用受限路由策略或模型决定工具顺序。

真实工程可设置模型调用次数、工具次数、Token、任务总耗时。LangGraph 的 recursion_limit 限制图执行 super-step 数量，不等于精确模型或工具次数，需同时建立业务级执行预算。

## 八、Checkpoint：为什么 Agent 需要保存执行进度？

十步复杂调查完成七步后，若网络失败或需要审批，没有保存任务状态就可能重做前七步，浪费资源、重复通知甚至重复业务操作。Checkpoint 在执行中保存图状态，以支持后续恢复。

![Checkpoint · 可恢复的执行状态](assets/P2-07/11-checkpoint.svg)

### 1. Thread、Run 和 Checkpoint 的区别

| 概念 | 含义 |
|---|---|
| Thread | 保存相关执行状态及历史的逻辑线程 |
| Run | 一次运行请求或任务执行 |
| Checkpoint | 执行步骤边界保存的状态快照 |
| Checkpointer | 实现状态快照存取的持久化组件 |

```text
Thread: INC-001
    Run 01：发现设备故障，完成风险调查
    Run 02：接收人工审批，继续任务
    Run 03：核验处理结果
```

相同 thread_id 用于组织相关状态，不意味着任意调用都会从中断位置继续。提交新输入与恢复中断是不同调用方式。

### 2. 如何配置 Checkpointer？

```python
from langgraph.checkpoint.memory import InMemorySaver
app = builder.compile(checkpointer=InMemorySaver())
config = {"configurable": {"thread_id": "INC-001"}}
```

InMemorySaver 保存进程内数据，进程退出后丢失；企业可配置 SQLite、PostgreSQL 等持久化实现，配合连接管理、备份和保留策略。

### 3. State 持久化不等于业务数据持久化

![任务执行状态与真实业务状态](assets/P2-07/12-state-vs-business.svg)

昨天暂停时设备为 FAULT，今天批准创建工单时可能已经修复。恢复任务后应重新核实当前对象状态、版本及权限，避免重复创建工单。

## 九、Interrupt 与 Human-in-the-loop：让 Agent 等待人工决策

重新排产、调用备用产能、创建工单、发送延期通知、费用变更等都可能需要人工决策。Human-in-the-loop 允许关键环节暂停，等待输入、审批或修正。LangGraph 使用 interrupt() 暂停，通过 Command(resume=...) 提供恢复输入。

![Human-in-the-loop · 人机协同审批](assets/P2-07/13-human.svg)

### 交互实验 04：暂停、审批、恢复与状态核验

[打开离线交互实验](interactive/P2-07/approval7.html)

先正常批准创建工单；重置后在批准后将设备状态改为正常；再切换只读用户观察权限限制。审批通过只是允许进入执行环节，不代表操作必定成功。所有操作为内存模拟，不涉及真实审批或工单。

### Interrupt 的工程陷阱

恢复时 interrupt() 所在节点从开头重新运行，并非从暂停的下一行继续。

```python
def approval_node(state):
    create_maintenance_order()  # 不应放在这里
    approved = interrupt("是否批准？")
    return {"approved": approved}
```

错误原因：审批前已经创建工单，恢复时还可能重复执行。正确思路是将审批与业务动作分为独立节点，审批通过后再调用受控操作，并保证幂等。Checkpoint 不自动保证外部副作用 Exactly-once。这将第三课 Action 治理、第四课事件可靠性和本课暂停恢复连接起来。

## 十、LangGraph 的记忆机制与上下文工程

Dify 项目中已采用固定规则、结构化状态、本轮输入和按需检索，而不是无差别提供全部历史。这种上下文工程同样适用于 LangGraph。

![上下文构建](assets/P2-07/14-context.svg)

| 类型 | 主要职责 | 典型数据 |
|---|---|---|
| State | 当前任务共享状态 | 当前对象、节点结果 |
| Checkpointer | 保存线程内执行状态 | 快照、暂停位置 |
| Store | 跨线程保存应用定义信息 | 用户偏好、共享知识 |
| Context | 当前模型调用实际获得信息 | Prompt、相关消息、工具结果 |
| Business Database | 权威业务记录 | 订单、设备、支付、维修状态 |

线程内检查点持久化与跨线程 Store 是不同机制。context_schema 可声明运行时依赖或配置，如调用者业务标识、数据库连接，并不意味着自动写入 Prompt。

### 如何设计企业 Agent 的状态结构？

```python
class AgentState(TypedDict):
    task_id: str
    goal: str
    object_ids: list[str]
    evidence: list[dict]
    risk_signals: list[str]
    remaining_budget: int
    pending_action: dict | None
    approval_id: str | None
    action_result: dict | None
```

保留来源、时间戳、版本，并按需裁剪。不要将全部数据库记录、完整文档、API 密钥和敏感信息塞入共享状态或模型消息、检查点。敏感数据要有租户隔离、访问控制、加密、最小化保留及删除策略。

### 售后维修智能体：业务插问与任务草稿隔离

用户正在填写维修申请，中途问“那这个维修大概需要多少钱？”，不应当作提交确认。

![会话插问与任务状态隔离](assets/P2-07/15-draft.svg)

这种设计并非 LangGraph 独有，原 Dify 实践已经采用类似思路。代码级框架提供更灵活的状态结构、任务级持久化、模块化路由及恢复机制。

## 十一、Subgraph 与多智能体协作

将全部业务逻辑放在同一个图中会形成难维护的巨大画布。Subgraph（子图）是可作为其他执行图组成部分的独立模块，用于拆分、复用和团队分工。

![Subgraph · 模块化业务能力](assets/P2-07/16-subgraph.svg)

子图不一定是 Agent，例如仅含 SQL 查询、图查询及规则计算的生产风险子图可以完全确定性执行。

### 1. Multi-Agent 什么时候有必要？

| Agent | 职责 |
|---|---|
| Equipment Agent | 调查设备故障、查询维修知识 |
| Production Agent | 调查生产任务与订单影响 |
| Supply Chain Agent | 分析物料及供应商风险 |
| Coordinator | 任务分派及综合结果 |

给每个角色一个 Prompt 不等于成熟多智能体。需要明确权限范围、输入输出契约、共享状态、依赖及失败处理，避免错误在多个 Agent 间传播。

### 2. 常见编排模式

![Router · 路由分发，每个任务通常交给合适模块](assets/P2-07/17-router.svg)

![Supervisor · 根据结果多次调度专业 Agent](assets/P2-07/18-supervisor.svg)

![Handoff · 随业务状态变化交接处理权](assets/P2-07/19-handoff.svg)

### 3. 单 Agent 与多 Agent 如何选择？

| 实际情况 | 建议方案 |
|---|---|
| 一个模型可以可靠完成任务 | 单 Agent + 工具 |
| 不同意图有明确处理路径 | Router + 专业工作流 |
| 流程复杂但可模块化 | 主图 + 子图 |
| 动态调查多个专业领域 | 评估 Supervisor + 多 Agent |
| 多项分析彼此独立 | 并行 Worker 或子图 |
| 业务责任、权限差异较大 | 独立服务及受控任务交接 |

制造业第一版宜使用一个主图加专业工具或子图，实际证明单 Agent 难以管理大量工具、上下文或独立任务时再增加多 Agent。多智能体不是成熟度标志，可靠完成业务任务才是。

## 十二、Dify 与 LangGraph 的真实区别

**LangGraph 并不是 Dify 的高级版本。** Dify 偏应用平台化，LangGraph 偏代码级任务编排。两者可以协同。

![应用平台与代码级编排框架](assets/P2-07/20-dify-vs-langgraph.svg)

Dify 已提供 Human Input 节点，支持工作流暂停、人工输入及恢复；具体能力取决于部署版本，不能认为只有 LangGraph 支持人在回路中。

| 维度 | Dify | LangGraph |
|---|---|---|
| 开发方式 | 可视化配置为主 | 代码开发为主 |
| 上手门槛 | 相对较低 | 需要编程基础 |
| 模型与知识库 | 平台集成 | 按需接入 |
| 业务路由 | 条件、循环、Agent 等 | 自定义节点、边、动态路由 |
| 状态管理 | 平台变量及执行状态 | 自定义状态及合并策略 |
| 人工介入 | Human Input 等 | Interrupt 与审批集成 |
| 模块化 | 工作流、工具及插件 | 函数、模块、子图 |
| 自动化测试 | 平台测试与外部评测 | 代码级单元和集成测试 |
| 部署 | 应用平台和管理界面 | 结合运行服务或部署方案 |
| 维护人员 | 产品、运营、研发 | 具备工程能力的团队 |

更多自由度意味着更多开发、测试和运维责任。

### 什么时候继续使用 Dify？

流程明确、运行稳定、产品人员直接维护、知识问答与业务 API 满足主要需求时优先保留。107 个节点不是迁移理由；应检查重复逻辑、规则变更成本、状态冲突、自动化测试困难，以及真实业务错误率、维护成本和性能。

### 什么时候值得引入 LangGraph？

![代码级编排选型决策](assets/P2-07/21-selection.svg)

[打开离线交互实验 05：Dify 与 LangGraph 选型辅助器](interactive/P2-07/select7.html)

先识别业务逻辑瓶颈还是编排瓶颈。前者可抽取共享后端服务，后者可局部试点。对于个人而言，学习 LangGraph 能扩展低代码编排经验，不代表立即迁移现有项目。

## 十三、Dify + LangGraph 的混合架构

![Hybrid Agent Architecture](assets/P2-07/22-hybrid.svg)

保留 Dify 作为部分应用平台，将复杂任务封装为 LangGraph 服务，共享企业本体及 Action 服务。Dify 调用设备故障调查服务获得 task_id，LangGraph 管理调查，完成后返回结果或通过事件通知。人工审批可由业务工作台显示待办，后台提交审批结果并恢复任务。

异步任务不应一直占用 Dify HTTP 请求等待审批，可使用任务状态查询、事件通知。建立清晰 API 边界，避免两个编排循环互相控制。企业共享的是对象查询、知识检索、规则判断、身份权限、业务动作与治理，而非一张巨大画布。

## 十四、工程实战：构建第一个 LangGraph 业务执行图

将设备、订单、风险规则与受控动作组合为最小应用，特意不接入大模型，以验证 State、条件路由、Checkpoint 与 Interrupt，区分框架、业务代码及模型问题。

![Equipment Incident Workflow](assets/P2-07/23-practice.svg)

建议独立 Python 虚拟环境，学习 1.x API 系列。无需 API Key、Ollama 或额外模型。

```bash
python -m pip install "langgraph>=1,<2"
```

完整教学代码：

```python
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
```

运行 `python main.py`，预期首次执行 query → detect → review 并暂停，恢复后执行 execute → END，模拟创建 WO-001。

| 修改内容 | 预期结果 |
|---|---|
| 改为 EQ-001，仅执行首次 invoke | 正常设备直接结束，不触发审批 |
| Command(resume=True) 改为 False | 拒绝创建工单 |
| 审批恢复前将 EQ-002 改为 RUNNING、版本 18 | 状态冲突，不创建工单 |
| 同一业务参数重复调用动作函数 | 返回原工单，不增加数量 |

```python
EQUIPMENT["EQ-002"] = {"status": "RUNNING", "version": 18}
```

本例仅用于本地单进程教学。内存字典没有事务和并发控制，模拟审批没有真实认证，InMemorySaver 无进程退出后的持久化。正式环境应替换为数据库约束、可信审批及受控业务服务。运行验证结果见版本验证记录。

## 十五、如何将 LangGraph 真正部署为企业服务？

编写执行图只是核心逻辑，不代表完整企业应用。

![Production Agent Runtime](assets/P2-07/24-runtime.svg)

| 自定义接口 | 用途 |
|---|---|
| POST /agent/tasks | 创建调查任务 |
| GET /agent/tasks/{id} | 查询任务状态 |
| GET /agent/tasks/{id}/result | 获取调查结果 |
| POST /agent/tasks/{id}/approval | 提交授权审批结果 |
| POST /agent/tasks/{id}/cancel | 请求取消任务 |

这些是自定义教学接口，并非框架固定接口。耗时任务返回 ID，由 Worker 处理；实时工作台可通过 SSE 输出已完成步骤、工具状态及审批等待信息。不要将模型内部推理当作审计记录，企业需要可核验的工具请求、来源、规则版本及真实操作结果。

### 可靠性与异常恢复

| 异常情况 | 建议处理方式 |
|---|---|
| 模型请求临时失败 | 有限重试及备用模型 |
| 业务接口超时 | 按错误类别重试、降级 |
| 审批长时间未完成 | 超时、提醒或取消 |
| 业务对象版本变化 | 重新核验，必要时重新审批 |
| 动作结果未知 | 查询原请求执行结果，避免盲目重试 |
| 并行更新冲突 | 正确设计 Reducer 与状态作用域 |
| 任务长期循环 | 最大步数、模型预算与总耗时限制 |
| 发布新版本后旧任务恢复 | 状态兼容、版本固定或迁移策略 |

### LangGraph 如何进行评测？

![五层工程评测](assets/P2-07/25-evaluation.svg)

节点单元测试、编排路径测试、状态恢复测试、业务动作测试、端到端业务评测。与售后项目 Badcase 收集、定位、修复及回归验证思路一致，代码框架可以沉淀更多自动化路径测试。

## 十六、P2-07 完整能力架构：企业主动式本体智能体

如何打通分散的系统，主动发现数据与业务问题，建设通用 Agent 架构？

![Enterprise Proactive Ontology Agent](assets/P2-07/26-proactive-architecture.svg)

本体服务统一业务语义与事实，图数据库查询复杂关系，KAG 提供专业知识检索和求解，LangGraph 组织复杂任务，后端负责真实操作与治理。能力架构并非强制串行调用链，简单异常可以直接由规则服务处理，不必经过大模型。

## 十七、FDE 面试重点问题与参考回答

### 1. 为什么使用 LangGraph，而不是 Dify？

我不会仅因为项目复杂就直接选择 LangGraph。Dify 有较完整的 AI 应用开发能力，适合快速完成标准知识问答、业务工作流和应用验证。当出现现有平台难以满足的复杂状态管理、动态任务分派、长时间任务恢复、模块复用及代码级测试需求时，我会评估 LangGraph。先抽取共享业务服务，再针对明确的编排瓶颈做代码级 POC，而不是整体替换稳定系统。

### 2. 如何保证 Agent 的动态执行可控？

先定义可用业务工具、状态结构和允许路径。对工具输入、权限、次数和任务预算做服务端校验；业务修改经过确定性规则、身份权限及必要人工审批。通过持久化、异常恢复与可观测性记录实际路径及工具结果。模型负责开放分析，不绕过企业规则。

### 3. 如何让多个 Agent 协同完成复杂业务任务？

先判断是否真的需要多智能体。单 Agent 加专业工具能够完成就不增加复杂度。涉及独立专业领域、知识来源和复杂依赖时，建立协调 Agent 与专业子图，明确输入输出契约、状态隔离和任务分派。统一业务服务与治理体系控制真实操作。

### 4. 如何保证 Agent 中断后安全恢复？

使用持久化检查点保存任务状态、结果及待办，恢复时读取线程记录。区分执行状态和真实业务状态，对暂停期间变化的设备、订单、库存及权限重新核验。通过幂等键、版本校验、事务和审计避免重复。检查点不自动保证外部操作一致性。

### 5. 你有 LangGraph 的实际项目经验吗？

目前生产项目主要使用 Dify 实现复杂业务工作流、结构化会话状态、RAG、API 集成和代码硬校验，已涉及状态管理、动态路由、动作控制及评测闭环。我正在学习 LangGraph 的 StateGraph、条件路由、检查点和人工介入，将低代码经验延伸到代码级 Agent 工程。如果企业有需求，我会先通过小规模业务原型验证，再接入现有系统。不要将学习内容包装为尚未完成的生产项目。

## 十八、随堂测试

[打开离线交互测验](interactive/P2-07/quiz7.html)

题库与解析见 [P2 随堂测试](docs/P2-随堂测试.md)。

<details>
<summary>查看原题与答案</summary>


### P2-07 测验题库（含答案）

1. LangGraph 的主要技术定位是什么？

   A. 大语言模型；B. 图数据库；C. 有状态 Agent 与工作流编排框架；D. 向量检索模型

   答案：C。LangGraph 负责组织任务执行、共享状态及控制流，并不直接替代模型或数据库。

2. LangGraph 的 Graph 与 Neo4j 的 Graph 有什么区别？

   A. 完全相同；B. 前者表达任务执行结构，后者表达实体及关系数据；C. 前者只能表示文档；D. 后者负责模型调用

   答案：B。执行图与业务关系图解决的是不同层次的问题。

3. State、Node、Edge 分别负责什么？

   A. 数据库、模型、向量；B. 共享状态、执行单元、执行路径；C. 服务器、容器、网络；D. 知识库、文档、分块

   答案：B。这三个概念构成 StateGraph 的基础。

4. 多个并行节点同时向 evidence 字段写入数据，应考虑什么？

   A. 增大模型参数；B. 设计合适的 Reducer；C. 删除共享状态；D. 无限重试

   答案：B。Reducer 决定多个状态更新如何合并，避免并发冲突。

5. Send 适合用于哪种业务情况？

   A. 根据运行时获取的订单列表分派多个分析任务；B. 创建知识库文档；C. 自动增加数据库权限；D. 训练大语言模型

   答案：A。Send 可用于根据运行时数据动态分派任务。

6. Agent 循环应该具备什么约束？

   A. 不限制执行次数；B. 只设置 Prompt；C. 明确的终止条件、调用预算和失败处理；D. 持续调用所有工具

   答案：C。循环执行必须考虑资源限制、任务终止和降级处理。

7. Checkpoint 的主要作用是什么？

   A. 自动保证外部业务事务；B. 保存执行状态，支持任务恢复；C. 替代所有业务数据库；D. 提升模型参数量

   答案：B。检查点用于任务执行状态持久化，不是业务数据库的替代品。

8. InMemorySaver 能否在整个 Python 进程退出后保留任务状态？

   A. 能；B. 不能，需要使用持久化存储实现；C. 只有调用模型时能；D. 由 Prompt 决定

   答案：B。内存检查点适合本地开发，不提供进程重启后的状态持久化。

9. interrupt() 所在节点恢复运行时，需要特别注意什么？

   A. 节点开头的逻辑可能重新执行，因此副作用需要隔离或幂等；B. 一定从下一行继续；C. 所有业务操作自动回滚；D. 不再需要审批

   答案：A。恢复时中断节点会重新开始执行，不能在中断前无保护地执行外部动作。

10. 人工批准创建工单后，设备状态已经发生变化，应该怎么办？

   A. 直接创建工单；B. 重新核验业务状态及版本，必要时重新审批；C. 修改数据库使其符合旧状态；D. 由模型猜测是否故障

   答案：B。审批绑定具体业务条件，状态变化后应重新验证。

11. Dify 节点数量较多，是否必须迁移到 LangGraph？

   A. 必须；B. 超过 100 个就必须迁移；C. 不必，应根据实际工程瓶颈及迁移收益判断；D. 所有企业都必须使用多 Agent

   答案：C。节点数量不是框架选型的唯一依据，关键是业务及维护需求。

12. 企业通用 Agent 架构应该优先沉淀什么？

   A. 一张无所不包的巨大画布；B. 统一业务服务、工具契约、语义模型、治理与评测能力；C. 所有业务规则都写进 Prompt；D. 让模型访问所有原始数据库

   答案：B。可复用的共享业务能力及工程治理比单一编排工具更重要。

</details>

## 十九、本节核心知识总结

| 核心概念 | 一句话记忆 |
|---|---|
| LangGraph | 有状态 Agent 与工作流编排框架 |
| StateGraph | 基于共享状态定义执行图 |
| DAG / Cyclic Graph | 有向无环图 / 支持循环执行 |
| State / Node / Edge | 共享任务状态 / 执行单元 / 执行路径 |
| Conditional Edge | 根据状态选择后续路径 |
| Reducer | 合并同字段多个状态更新 |
| Command / Send | 状态更新与任务控制 / 动态分派 |
| Fan-out / Fan-in | 并行分发与汇总 |
| ReAct | 推理与行动结合 |
| Checkpoint / Checkpointer | 执行快照 / 存取组件 |
| Thread | 组织相关任务状态的逻辑线程 |
| Interrupt / Resume | 暂停等待输入 / 恢复任务 |
| Human-in-the-loop | 关键节点人工判断 |
| Subgraph | 可独立构建与复用的子图 |
| Supervisor | 协调多个专业 Agent 或模块 |
| Context Engineering | 为本次调用组织适当上下文 |
| Durable Execution | 借助持久化等机制可靠恢复 |

![第七课最重要的一张图](assets/P2-07/27-summary.svg)

**本体定义企业业务世界，LangGraph 组织智能体在这个业务世界中的任务执行过程。**

官方资料：[LangGraph Overview](https://docs.langchain.com/oss/python/langgraph/overview) · [Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api) · [Checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers) · [Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) · [Workflows and Agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents)

## 二十、课程总体进度

P0、P1 已归档；本节包含 5 个模拟实验、12 道测试和一套不依赖模型的 Python 实战示例。下一课 P2-08 形式化本体。V0.8 已统一归档 P2 两课；历史教学进度为 7/8，现阶段 8/8。
