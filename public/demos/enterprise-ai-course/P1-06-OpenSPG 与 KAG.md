---

# P1-06｜OpenSPG 与 KAG

> 从知识图谱走向语义增强与知识推理


如果不能采用 Palantir，能否借助 OpenSPG 与 KAG 构建本体智能体？本课重点理解语义对齐、知识建模、知识构建与逻辑求解，并区分知识增强与企业运营执行。
![从 P0 到 P1](assets/P1-06/01-roadmap.svg)
## 一、OpenSPG、SPG、KAG 分别是什么？
SPG（Semantic-enhanced Programmable Graph）是语义增强可编程图谱框架。OpenSPG 是蚂蚁集团与 OpenKG 联合推出的知识图谱引擎。KAG（Knowledge Augmented Generation）基于 OpenSPG 与 LLM，面向专业领域知识构建、混合检索与逻辑求解。
![SPG、OpenSPG、KAG 关系](assets/P1-06/02-stack.svg)
| 名称 | 技术定位 |
|---|---|
| Neo4j | 图数据库 |
| SPG | 知识表示框架 |
| OpenSPG | 知识图谱引擎 |
| KAG | 知识增强生成与求解 |
| Dify | AI 应用开发编排 |
| Palantir Foundry | 企业数据与运营平台 |
这些不是从低到高的六个技术等级。
## 二、普通图数据库为什么还需要语义增强？
MES 的 EQ-002、维修系统的数控机床 B、巡检记录的二号机床、手册的 CNC-B、维修报告的 B 号加工中心，可能描述同一台设备，但不能直接按文本相似度合并。
![语义对齐](assets/P1-06/03-alignment.svg)
| 概念 | 含义 |
|---|---|
| Entity Recognition | 识别实体 |
| Entity Linking | 关联标准对象 |
| Entity Resolution | 判断记录是否指向同一实体 |
| Normalization | 规范表达 |
| Semantic Alignment | 对齐对象及业务含义 |
| Knowledge Fusion | 整合知识、处理冲突 |
[打开离线交互实验](interactive/P1-06/align.html)
语义相似不等于身份相同；主数据、业务人员核验仍是必要环节。
## 三、SPG Schema：如何定义专业领域知识？
![SPG 知识类型](assets/P1-06/04-types.svg)
EntityType 表示具体业务对象；ConceptType 表示领域分类；EventType 表示事件及参与要素。设备 EQ-002 不等于数控机床分类，主轴过载是故障概念。
```yaml
Equipment(设备): EntityType
    properties:
        equipmentCode(设备编号): Text
        status(设备状态): Text
        model(设备型号): Text
    relations:
        assignedTo(分配给): Task
Task(生产任务): EntityType
    properties:
        progress(生产进度): Double
    relations:
        belongsTo(所属订单): Order
Order(订单): EntityType
    properties:
        orderCode(订单编号): Text
FaultType(故障类型): ConceptType
    hypernymPredicate: isA
```
简化教学示例，未在 OpenSPG 编译验证；实际 Schema 需补齐命名空间及版本对应类型定义。
![Schema 与 Instance](assets/P1-06/05-schema.svg)
Schema 定义类型与语义，Instance 是实际对象。AI 辅助初稿，专家审核，工程实施约束。
## 四、知识构建：KAG Builder 如何将文档变成知识？
![Knowledge Building Pipeline](assets/P1-06/06-builder.svg)
结构化数据、非结构化文档及专家知识进入 Reader、Extraction、Schema Mapping、Alignment，再构建图谱及文本索引。保留图与原始证据的联系。
| 方式 | 优点 | 风险 |
|---|---|---|
| Schema-free | 自由发现知识 | 关系与类型混乱 |
| Schema-constrained | 结构稳定可治理 | 遗漏未覆盖知识 |
两种方法可结合。
[打开离线交互实验](interactive/P1-06/extract.html)
抽取出的候选知识不是已确认事实。故障原因猜测及恢复时间估计需保留状态与来源；不可覆盖 MES 权威实时状态。
## 五、知识推理：图谱如何得到原本没有直接记录的结论？
![事实与派生知识](assets/P1-06/07-inference.svg)
已知 AssignedTo(E,T) 与 BelongsTo(T,O)，在明确规则成立时推导 RelatedToOrder(E,O)。符号推理基于事实与规则，通常可复现及追踪；LLM 擅长理解非结构化资料和开放问题，但可能出错，解释也未必反映实际过程。事实过期或规则错误同样会导致符号推理错误。
[打开离线交互实验](interactive/P1-06/infer.html)
未命中规则不代表不存在其他风险。
## 六、KAG Solver：如何把复杂问题拆成可以执行的步骤？
![逻辑形式引导混合求解](assets/P1-06/08-solver.svg)
Logical Form 将自然语言问题组织为明确输入、操作、依赖和输出，而非长篇思考。检索、知识推导、数值计算、语言分析共同求解。
```python
# 教学伪代码，非 KAG SDK
 equipment = retrieve_equipment('EQ-002')
 tasks = retrieve_related_tasks(equipment.id)
 orders = retrieve_related_orders(tasks)
 risks = filter_orders(orders, remaining_days_lte=2, progress_lt=50)
 manual = retrieve_maintenance_knowledge(model=equipment.model, fault_type='主轴过载')
 answer = generate_answer(equipment, risks, manual)
```
[打开离线交互实验](interactive/P1-06/solver.html)
证据不足时应明确知识缺失，交给授权工程师核实，而不是生成无依据的具体维修指令。
## 七、RAG、GraphRAG 与 KAG 的真实区别
![三类知识增强方式](assets/P1-06/09-ragcompare.svg)
| 维度 | 基础 RAG | GraphRAG | KAG |
|---|---|---|---|
| 知识形式 | 文本 | 图与文本 | 领域模型、图谱、文本 |
| 检索 | 向量、关键词 | 图增强 | 混合检索及求解 |
| 多跳 | 可迭代检索 | 重点之一 | 重点之一 |
| Schema | 非必需 | 视实现 | 支持显式领域建模 |
| 计算 | 可外接工具 | 视实现 | 混合求解组成 |
| 建设成本 | 通常较低 | 视复杂度 | 可能需更多建模 |
| 业务动作 | 额外实现 | 额外实现 | 额外实现 |
不能简单视为 RAG 1.0、GraphRAG 2.0、KAG 3.0。需比较具体实现与业务评测。
## 八、OpenSPG 与 Palantir 的运营型本体有什么区别？
![OpenSPG + KAG 与 Foundry 对比](assets/P1-06/10-palantir.svg)
| 能力 | OpenSPG + KAG | Foundry Ontology |
|---|---|---|
| 实体关系建模 | 核心 | 核心 |
| 领域语义 | 核心 | 业务语义 |
| 文档抽取、知识问答 | KAG 重点 | 结合其他平台能力 |
| 对象变更 | 需业务集成 | 集成 Action |
| 跨系统事务审批 | 需额外设计 | 仍需结合业务系统 |
| 访问与执行治理 | 评估并补充 | 集成对象与动作治理 |
| 运营工作台 | 按场景建设 | 集成应用工具 |
![国内组合架构](assets/P1-06/11-domestic.svg)
OpenSPG 和 KAG 可作为知识语义与求解服务，不能自动构成完整运营型本体平台。企业仍需权威数据、实时规则、受控 Action、事务审批审计及事件闭环。
## 九、AI 能不能自动帮企业构建本体？
![AI 辅助本体建模](assets/P1-06/12-buildonto.svg)
AI 可以分析数据库、接口、制度、历史记录，发现候选对象、关系、规则、术语，编写 Schema 和映射初稿，生成测试。最终业务语义、标识、状态与权限由责任主体确认。
![相同名称，不同业务语义](assets/P1-06/13-conflict.svg)
MES 的 completed 可能是生产完成，ERP 是履约完成，财务是结算完成。不能因名称一样直接合并。可拆分 productionStatus、deliveryStatus、settlementStatus。
[打开离线交互实验](interactive/P1-06/review.html)
Ontology Builder 是可探索的 AI 产品功能，专家审核和工程发布不能省略。
## 十、如何将 KAG 与 Dify 结合？
![Dify + KAG + Ontology Service](assets/P1-06/14-dify.svg)
```http
POST /knowledge/solve
GET /equipment/EQ-002/impact
POST /actions/create-maintenance-order
```
以上均为教学自定义接口，不是 KAG 官方 API。统一响应契约示例：
```json
{"answer":"建议由授权维修人员核实故障报警记录。","evidence":[{"source_id":"DOC-021","document_version":"V2.0","section":"故障处理流程"}],"unresolved":["设备具体故障原因尚未确认"],"status":"partial"}
```
明确结论依据及未解决事项，不能仅返回长字符串。
## 十一、结合售后维修智能体，KAG 值不值得引入？
![售后知识能力演进](assets/P1-06/15-medical.svg)
| 问题 | 优先方式 |
|---|---|
| FAQ 检索不准 | 分块、重排、RAG |
| 型号与版本匹配 | 元数据过滤 |
| 维修单状态 | 中台 API |
| 押金费用 | 确定性规则 |
| 多型号多故障关联 | 评估图谱 |
| 跨文档复杂推理 | 评估 KAG |
| 提交申请 | 受控 Action |
现有方案已覆盖大量需求，没有充分理由立即迁移；未来知识规模、关系及求解复杂度显著增加时再试点。
## 十二、如何评估 KAG 是否真的有价值？
评测集覆盖单文档事实、多条件筛选、多跳知识、跨文档分析、数值计算、冲突知识、知识缺失。用相同数据和问题比较基础 RAG、混合检索与 KAG。
[打开离线交互实验](interactive/P1-06/roi.html)
默认 1,000 问答、30% 复杂、正确率从 60% 到 85%，预计每天新增 75 个正确回答，额外 500 元/天，每个新增正确答案 6.67 元。假设数据，不含开发、建模、维护及错误损失。
## 十三、OpenSPG 与 KAG 的学习及工程实践路线
理解类型定义 → 官方最小示例 → 自定义制造业 Schema → 知识抽取和语义对齐 → 测试复杂求解 → 接入 Dify 与业务后端 → 对照评测。本课不混用版本安装命令，综合实践需确定依赖版本并联调。

官方资源：[OpenSPG](https://github.com/OpenSPG/openspg)、[KAG](https://github.com/OpenSPG/KAG)、[技术文档](https://openspg.github.io/v2/)、[供应链示例](https://github.com/OpenSPG/KAG/tree/master/kag/examples/supplychain/schema)、[KAG 论文](https://arxiv.org/abs/2409.13731)、[Foundry Ontology](https://www.palantir.com/docs/foundry/ontology/overview/)。
## 十四、FDE 面试重点问题与参考回答
**能否替代 Palantir？** OpenSPG 与 KAG 提供知识图谱语义和专业求解，不等同 Foundry 的运营平台；结合现有业务系统补齐实时查询、规则、受控动作、权限及治理。

**本体需要人工定义还是 AI 生成？** AI 辅助候选生成，专家确认对象身份和业务语义，技术团队实施映射、约束、验证与版本管理。

**KAG 与 RAG 区别？** 领域语义、图文混合检索、逻辑形式引导求解；根据真实评测和成本选择，不盲目替换 FAQ。

**KAG 如何用于主动异常发现？** 时间/事件及规则触发检测，图查询追踪对象，复杂知识问题调用 KAG，业务动作审批及结果验证形成闭环。
## 十五、P1 阶段综合架构
![P0 + P1 综合架构](assets/P1-06/16-architecture.svg)
先解决业务问题，再沉淀共享能力，最后形成平台。参考组合架构并不要求每个模块全部建设。
## 十六、随堂测试
[打开离线交互实验](interactive/P1-06/quiz6.html)
## 十七、本节核心知识总结
| 概念 | 一句话记忆 |
|---|---|
| SPG / OpenSPG / KAG | 语义增强框架 / 知识图谱引擎 / 知识增强求解 |
| EntityType / ConceptType / EventType | 实体 / 概念 / 事件 |
| Schema / Instance | 类型定义 / 实际实例 |
| Entity Linking / Resolution | 标准对象关联 / 身份消歧 |
| Alignment / Extraction / Fusion | 语义对齐 / 抽取 / 融合 |
| Symbolic Reasoning / Logical Form | 明确规则推导 / 结构化求解 |
| Builder / Solver | 知识构建 / 混合求解 |
| Operational Ontology | 语义、状态、规则、动作及治理 |
![数据、语义、知识、运营](assets/P1-06/17-summary.svg)
理解世界与改变世界是不同的工程能力。OpenSPG 与 KAG 增强知识表示、检索与理解，运营型本体需要与实时业务状态、执行及反馈连接。
## 十八、课程总体进度
P0、P1 六课归档，课程进度 75%。下一课 P2-07 LangGraph 与复杂 Agent 编排。
