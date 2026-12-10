# 企业级 AI 与本体智能体工程实战课程

> V0.3 · P0 核心基础 · 第一至三课已归档  
> 面向 AI 产品经理、FDE 与企业级 AI 应用落地工程师。以制造业场景贯穿业务建模、数据集成和后端工程实践。

## 课程目录

| 阶段 | 课程 | 状态 |
|---|---|---|
| P0 核心基础 | [01 · 业务本体建模](#第一课业务本体建模) | 已归档 |
| P0 核心基础 | [02 · SQL 与跨系统数据映射](#第二课sql-与跨系统数据映射) | 已归档 |
| P0 核心基础 | [03 · Python 与 FastAPI](#第三课python-与-fastapi本体服务的工程实现) | 已归档 |
| P1 工程进阶 | 04 · 规则引擎、事件驱动与定时任务 | 待学习 |
| P1 工程进阶 | 05 · 图数据库与图查询 | 待学习 |
| P1 工程进阶 | 06 · OpenSPG 与 KAG | 待学习 |
| P2 深度拓展 | 07 · LangGraph 与复杂 Agent 编排 | 待学习 |
| P2 深度拓展 | 08 · OWL、RDF、SPARQL、SHACL | 待学习 |

## 版本记录与维护约定

| 版本 | 更新内容 |
|---|---|
| V0.1 | 归档第一课《业务本体建模》，配套 10 张 SVG 图示及 5 道随堂测试 |
| V0.2 | 追加第二课、26 张 SVG、6 个 HTML 交互组件及离线课程网站 |
| V0.3 | 追加第三课、22 张 SVG、6 个新交互组件、FastAPI 示例及测试 |

逐课学习、讨论、确认后再追加；已确认课程不擅自删减或改写。每课图示保存在独立的 `assets` 子目录中，由主文档通过相对路径引用。P1、P2 后续课程尚未编写。交互组件位于 `interactive`，打开 `index.html` 可离线阅读完整课程。

---

# 第一课｜业务本体建模

**学习目标：** 理解 Object、Property、Link、State、Rule、Action 六个核心要素，以及数据映射和治理如何让本体成为可运行的业务能力。能够解释本体与 Agent、数据库、业务系统的分工，并结合自己的项目判断本体化建设的价值。

本节暂不涉及复杂代码、RDF、OWL 或图数据库的具体实现，先理解底层业务逻辑。

## 1. 本体究竟是什么？

企业本体可以先理解为：**对企业真实业务世界的一套统一、机器可理解的结构化描述。**

传统数据库关心数据怎么存储，传统业务系统关心业务怎么处理，本体则着重说明这些数据在真实业务世界中代表什么、彼此有什么关系、可以进行什么操作。这是教学上的侧重点区别，并不意味着数据库和业务系统不能表达业务语义。

![图 1：本体总体架构](assets/P0-01/01-本体总体架构.svg)

Palantir Foundry 的运营型本体包括两个重要方面：

- **Semantic（语义）：** 对象、属性、关系，描述企业世界是什么样的。
- **Kinetic（动态操作）：** 动作、函数及相关治理能力，描述如何在约束下改变企业业务状态。

这也是运营型本体区别于仅用于知识表达与查询的图谱方案的重要方面。为了方便工程学习，我们将其拆成六个核心要素，再加上数据映射和权限治理。这是本课程采用的教学框架，并不是统一的国际本体标准，也不是 Palantir 官方术语的完整分类。

## 2. 本体的六个核心要素

### 2.1 Object —— 业务对象

**企业中需要被识别、管理、查询或操作的业务实体是什么？**

假设我们进入一家制造业企业，第一步就是识别业务对象。

| 业务对象 | 英文名称 |
|---|---|
| 生产订单 | ProductionOrder |
| 生产设备 | Equipment |
| 物料 | Material |
| 员工 | Employee |
| 库存 | Inventory |
| 维修工单 | WorkOrder |

这里还需要区分两个概念：

| 概念 | 示例 | 含义 |
|---|---|---|
| Object Type | 生产设备 | 对象类型，相当于定义模板 |
| Object Instance | 001 号数控机床 | 一个真实存在的业务对象 |
| Object Instance | 002 号数控机床 | 另一个真实存在的业务对象 |

![图 2：对象类型与对象实例](assets/P0-01/02-业务对象模型.svg)

你可以将 Object Type 理解为产品设计中的数据模型，将 Object Instance 理解为一条具体业务记录。不过，一个业务对象不一定对应一张数据库表，也可能由多个系统、多个数据表共同提供数据。

### 2.2 Property —— 对象属性

**这个对象有哪些业务特征？**

例如，定义一个生产设备对象：

| 属性 | 数据类型 | 实例值 |
|---|---|---|
| 设备编号 | String | EQ-001 |
| 设备名称 | String | 数控机床 |
| 运行状态 | Enum | 故障停机 |
| 实时温度 | Float | 92℃ |
| 所属车间 ID | String | WS-01 |
| 累计运行时间 | Number | 1,280h |
| 最近维修日期 | Date | 2026-12-01 |

![图 3：生产设备的属性](assets/P0-01/03-设备对象属性.svg)

在定义属性的时候，不仅要考虑字段名称，还要考虑：

- 数据类型、单位、是否必填。
- 数据来源、更新频率。
- 属性的业务含义。
- 是否允许修改、谁可以查看。
- 数据异常或缺失时如何处理。

这些实际上就是你以前做产品需求、定义字段和业务逻辑时已经接触过的内容。

### 2.3 Link —— 对象关系

**不同业务对象之间存在什么关系？**

这是本体非常关键的部分，因为企业真正的业务问题往往不是出现在单个对象上，而是出现在多个对象之间。

![图 4：制造业跨系统业务对象关系](assets/P0-01/04-业务对象关系.svg)

关系通常有三种基数：

| 关系 | 含义 | 例子 |
|---|---|---|
| 1:1 | 一对一 | 员工与当前唯一工号（假设工号不共享） |
| 1:N | 一对多 | 一个车间包含多台设备 |
| M:N | 多对多 | 一个生产任务使用多台设备，一台设备服务多个任务 |

图中关系和基数是教学示例；实际需要确认是否允许跨车间调拨、历史关系如何记录、任务和订单是否存在合并拆分等情况。

为什么关系这么重要？假设一台设备坏了，如果没有统一的关系模型，AI 可能只能知道设备坏了。有了关系模型之后，就可以进一步查询：

**设备故障 → 关联生产任务 → 关联客户订单 → 可能延期的交付 → 对应客户及责任人。**

这种能力通常称为多跳查询、依赖追踪和影响分析。但是，沿着关系找到可能受影响的对象，不等于已经证明了实际影响，还需要结合排产、备用设备、时间窗口等数据验证。

### 2.4 State —— 业务状态

**一个业务对象当前处于什么阶段，可以如何变化？**

这个部分你应该比较熟悉，因为你之前做售后维修智能体时，就涉及了 25 个维修单状态以及大量状态流转规则。本体建模中同样可以使用状态机。

![图 5：设备状态机](assets/P0-01/05-设备状态机.svg)

| 当前状态 | 触发事件 | 目标状态 |
|---|---|---|
| 待机 | 启动设备 | 正常运行 |
| 正常运行 | 正常停机 | 待机 |
| 正常运行 | 检测到故障 | 故障停机 |
| 故障停机 | 开始维修 | 维修中 |
| 维修中 | 维修完成 | 验收中 |
| 验收中 | 验收通过 | 待机 |
| 验收中 | 验收失败 | 维修中 |

状态可以作为对象的一个属性，而状态机负责约束这个属性如何变化。上述只是简化的业务管理状态，不是设备实时安全控制逻辑。

**不应该让大模型直接判断某个业务状态能不能随意跳转，而应该由确定性的业务代码进行校验。**

### 2.5 Rule —— 业务规则

**企业判断事情是否正确、是否异常、是否允许执行的标准是什么？**

| 规则类型 | 判断条件 | 处理方式 |
|---|---|---|
| 数据质量规则 | 设备编号在应唯一的范围内重复 | 标记数据异常 |
| 业务异常规则 | 物料可用库存低于生产需求 | 产生缺料预警 |
| 设备监测规则 | 温度超过设备安全阈值 | 产生设备预警 |
| 状态约束规则 | 未通过验收 | 禁止进入恢复生产的业务状态 |
| 权限规则 | 非授权维修人员 | 禁止确认维修完成 |
| 跨系统规则 | ERP 已取消订单，MES 仍在生产 | 产生待核实的业务一致性告警 |

其中最后一条非常符合面试企业提出的需求：主动发现不同系统之间存在的数据或业务问题。

![图 6：跨系统业务一致性检测](assets/P0-01/06-跨系统异常检测.svg)

ERP 中的订单 PO-001 已取消，MES 中关联任务 T-001 仍处于生产中。系统需要核对两者的关联、同步时间、取消生效时间以及是否允许继续生产等业务例外，然后判断是否应该产生告警并通知生产负责人核实。

这里不一定需要 AI。通过 SQL、规则引擎、定时任务就能够发现这类确定性的候选异常。AI 更适合在发现异常后，进一步结合业务上下文分析候选原因、阅读相关记录、整理证据和生成处理建议。

这就是**确定性规则与概率性 AI 能力的分工**。

### 2.6 Action —— 业务动作

**允许对真实业务世界执行什么操作？**

| 动作名称 | 操作对象 | 业务效果 |
|---|---|---|
| CreateWorkOrder | 设备 | 创建维修工单 |
| AssignEmployee | 维修工单 | 指派维修人员 |
| RescheduleTask | 生产任务 | 调整生产排期 |
| TransferMaterial | 库存 | 调拨物料 |
| CompleteMaintenance | 设备或维修工单 | 提交维修完成 |
| NotifyManager | 责任人 | 发送异常通知 |

Action 不只是一个 API 地址，而是一个具有明确业务含义和约束条件的操作定义。例如创建维修工单：

![图 7：受控业务动作](assets/P0-01/07-受控业务动作.svg)

| 动作定义 | 示例 |
|---|---|
| 输入参数 Input | 设备 ID、故障描述、优先级 |
| 执行条件 Precondition | 设备存在且符合报修条件，不存在重复的未完成故障工单 |
| 权限 Permission | 生产主管或经授权的智能体服务 |
| 执行逻辑 Execution | 调用维修系统 API，创建工单 |
| 执行结果 Output | 返回工单编号、创建状态 |
| 审计 Audit | 记录操作者、触发原因、执行时间及结果 |

Palantir 的 Action Type 也包含参数、执行规则和提交条件等机制，用于实现受控业务变更。课程中的通用业务动作定义可以包括通知或外部系统调用，不要求逐项等同于该平台的 Action Type。

Agent 可以选择调用这个动作，但真正是否允许执行，必须由后端的权限和规则进行校验。涉及重复提交时，还需要由服务端保证幂等性或唯一性约束，而不能仅依靠模型判断。

## 3. 除了六个要素，还要掌握两个工程能力

只定义对象、关系、规则和动作，还不能让本体真正运行起来。

### 3.1 Data Mapping —— 数据映射

数据映射解决的是本体和真实企业系统之间的连接问题。

![图 8：跨系统统一设备对象的数据映射](assets/P0-01/08-数据映射.svg)

| 系统 | 示例字段 | 统一对象中的含义 |
|---|---|---|
| MES | machine_id、machine_name、run_status | 设备身份、名称、运行状态 |
| IoT 平台 | device_code、temperature、runtime | 设备身份、温度、运行时长 |
| 维修系统 | asset_id、repair_date、repair_status | 设备身份、维修时间、维修状态 |

三个系统里可能存在不同的设备 ID、字段名称和状态编码。我们需要建立统一的映射关系，确认哪些数据实际上对应同一台设备。

统一身份并不代表必须修改原始系统编号，也可以通过主数据或映射表实现。还要定义数据源优先级、时间戳、单位转换和缺失值处理等规则。

这会是下一课 SQL 和主数据管理的重点。

### 3.2 Governance —— 治理

本体还需要定义和实施数据访问、动作执行、模型版本、操作审计等治理机制。

例如，销售人员可以查询订单交付状态，但不能修改生产计划；Agent 可以生成设备维修建议，但不能未经授权直接停止生产线。

权限必须在服务端真正执行，而不能只写进 Prompt 里。执行权限需要绑定实际用户或受控服务身份，并遵循最小权限原则。

## 4. 将上述能力组合起来，Agent 是如何工作的？

假设企业管理者提出一个问题：

**「帮我看看今天有哪些订单存在交付延期风险，是什么原因导致的，应该怎么解决？」**

![图 9：Agent 利用本体完成业务分析的调用链路](assets/P0-01/09-Agent调用链路.svg)

这里的 Agent 不需要每次都重新理解企业全部数据库的字段，也不需要每次重新推断业务对象之间的关系。这些能力可以被沉淀在本体模型及服务层中。

- Agent 理解意图并选择需要调用的业务查询能力。
- 本体服务提供对象、属性、关系和状态，确定性的规则检验异常及风险。
- Agent 根据返回的证据分析候选原因，提出建议，区分已验证事实与推测。
- 需要执行操作时，通过受控动作接口，进行权限、业务条件、审批及审计校验。

图中的流程是逻辑示意，工程实现不一定逐步调用所有环节，也可以并行查询或由后端聚合。

如果要实现主动发现问题，还需要增加事件监听、定时调度或监控机制，在异常发生时自动触发分析流程，而不必等待用户提问。实际还要考虑告警去重、数据延迟、重试及责任人处理闭环等问题。

## 5. 回过头看自己的售后维修智能体

其实你并不是完全没有接触过本体建模。你之前做的售后维修智能体，已经具备了很多相关的基础能力。

| 本体要素 | 售后维修智能体中的对应实践 |
|---|---|
| Object | 患者、产品、维修单、备品 |
| Property | 产品型号、押金金额、物流单号 |
| Link | 患者关联产品，维修单关联产品及备品 |
| State | 25 个售后维修单状态 |
| Rule | 押金规则、维修费用规则、状态流转校验 |
| Action | 提交维修申请、查询进度、跳转支付（此处包含广义业务操作，查询不属于状态变更） |
| Mapping | Dify 会话变量与业务中台 API 数据映射 |
| Governance | 医疗红线、代码硬校验、接口权限控制 |

你之前是围绕一个具体业务场景，通过 Dify 工作流、会话变量、API 和代码节点来组织这些业务能力。

而运营型本体的建设思路，是将这些业务语义和操作能力进一步抽象出来，形成独立、统一、可复用的服务层，供多个智能体和业务应用使用。

![图 10：场景专用工作流与共享本体架构对比](assets/P0-01/10-共享本体架构.svg)

当然，不能因此就说你之前的项目已经实现了完整的本体架构。但你已经有了业务建模、状态管理、规则约束和受控动作执行方面的实践基础。图中专用工作流和共享本体是两种架构示意，并不是对现有企业内部实际系统部署的描述。

## 6. 随堂测试

[打开业务本体建模交互测试](interactive/P0-01/quiz.html)

先独立完成，再查看答案解析。

**第 1 题：** 企业有 ERP、MES 两套系统，其中设备编号不一致，首先应该解决什么？

A. 更换更强的大模型  
B. 统一对象标识与数据映射  
C. 增加 RAG 知识库  
D. 增加 Agent 数量

**第 2 题：** 设备故障后，需要查询哪些客户订单可能受到影响，主要依赖本体的什么能力？

A. Property 属性  
B. Prompt 提示词  
C. Link 对象关系  
D. 向量检索

**第 3 题：** ERP 订单已取消，但 MES 仍在生产，这类确定性异常应该优先使用什么发现？

A. 让大模型不断扫描全部数据  
B. SQL 与业务规则检测  
C. 模型微调  
D. 向量数据库

**第 4 题：** Agent 判断某台设备需要维修，应该如何创建维修工单？

A. 直接修改生产数据库  
B. 在对话中声称已创建  
C. 调用受权限和规则约束的 Action  
D. 修改本体中的权限规则

**第 5 题：** 如果企业没有图数据库，能否建设轻量级运营本体？

A. 不能，本体必须使用图数据库  
B. 可以，关系型数据库也能支撑业务建模  
C. 只能建立 RAG  
D. 必须先采购 Palantir

### 答案与解析

| 题号 | 答案 | 解析 |
|---|---|---|
| 1 | B | 必须先完成对象身份识别和数据映射，否则跨系统查询可能关联到错误的设备。 |
| 2 | C | 通过设备、生产任务、订单之间的关系进行依赖追踪，再结合实际业务数据验证影响。 |
| 3 | B | 确定性异常优先交给 SQL 或规则引擎，AI 可以负责进一步分析和解释。 |
| 4 | C | Agent 应通过受控动作接口完成执行，由后端校验条件、权限并记录审计信息。 |
| 5 | B | 本体属于业务语义建模层，存储技术可以根据业务关系、查询和事务需求选择。 |

每题 20 分，共 100 分。

## 7. 本节需要记住的核心知识

| 核心概念 | 一句话记忆 |
|---|---|
| Object | 企业中有什么 |
| Property | 对象是什么样的 |
| Link | 对象之间有什么关系 |
| State | 对象现在处于什么阶段 |
| Rule | 什么是正确的、允许的、异常的 |
| Action | 可以对对象做什么 |
| Mapping | 真实数据从哪里来 |
| Governance | 谁能做、如何保证安全 |

**本体负责描述业务世界，Agent 负责理解问题与推理，工程系统负责保证规则和动作可靠执行。**

第一课理解到这个程度，就可以进入下一课了。不需要现在就去钻研 OWL、RDF、SPARQL。

下一课：**SQL 与跨系统数据映射。** 继续使用制造业案例，重点学习不同数据库里的数据到底是怎么打通的、如何统一业务对象，以及本体如何获取真实业务数据。这也是面试时很可能被进一步追问的工程问题。

### 参考资料

- [Palantir Foundry — Ontology Overview](https://www.palantir.com/docs/foundry/ontology/)
- [Palantir Foundry — Core Concepts](https://www.palantir.com/docs/foundry/ontology/core-concepts/)
- [Palantir Foundry — Object Types](https://www.palantir.com/docs/foundry/object-link-types/object-types-overview/)
- [Palantir Foundry — Action Types](https://www.palantir.com/docs/foundry/action-types/overview/)
- [Palantir Foundry — Object Permissioning](https://www.palantir.com/docs/foundry/object-permissioning/overview/)

---

*第一课完。*


---

# 第二课｜SQL 与跨系统数据映射

第一课解决了如何将企业真实业务世界抽象为本体模型的问题。但定义对象、属性、关系、状态、规则和动作，并不意味着 Agent 已经拥有真实业务数据。企业数据可能分散在几十甚至上百个系统中。本节以制造业为例，学习如何打通数据、统一业务语义，并主动发现数据问题和业务问题。暂不要求独立编写复杂 SQL，重点是看懂工程原理。

![P0 学习路线](assets/P0-02/01-learning.svg)

**学习目标：** 理解数据孤岛、SQL 与主外键、JOIN、跨源数据接入、主数据与语义映射、主动异常检测、AI 介入边界，以及数据中台和本体的关系。

## 一、为什么企业会产生数据孤岛？

不同建设时期、不同供应商及技术栈形成独立系统。例如 ERP 管理订单、采购和物料，MES 管理生产、设备和工序，WMS 管理库存，HR 管理人员及排班，CRM 管理客户。单个系统运作正常，并不意味着跨系统业务能够得到完整解释。

![数据孤岛](assets/P0-02/02-silos.svg)

管理者想知道订单为什么延期：物料不足、设备故障、人员排班还是生产计划？各系统只掌握部分事实。

| 层次 | 问题 | 举例 |
|---|---|---|
| 物理孤岛 | 数据分散存储 | 不同数据库、服务器 |
| 接口孤岛 | 缺少访问通道 | 老系统未开放 API |
| 标识孤岛 | 同一对象有不同编号 | 同一设备三个 ID |
| 语义孤岛 | 字段含义不同 | 库存口径不同 |
| 权限孤岛 | 访问约束不同 | 生产部门不能读取全部 HR 数据 |

**物理打通不等于语义打通。** 即使将所有表复制到数据仓库，不知道哪些记录代表同一设备、哪些状态代表同一业务含义，仍无法正确关联。

## 二、SQL 到底是什么？

SQL（Structured Query Language）是定义、查询和操作关系型数据库的语言。可暂将关系型数据库理解为具有严格结构与约束的 Excel 表格。SQL 是向数据库提出问题、读取或修改数据的方式。

![SQL 查询链路](assets/P0-02/03-sql.svg)

### 1. 认识数据库表

MES 设备表 `equipment`：

| equipment_id | name | status | temperature |
|---|---|---|---:|
| EQ-001 | 数控机床 A | RUNNING | 65 |
| EQ-002 | 数控机床 B | FAULT | 92 |
| EQ-003 | 自动装配机 | IDLE | 35 |
| EQ-004 | 激光切割机 | RUNNING | 72 |
| EQ-005 | 数控机床 C | FAULT | 88 |

每行是一条设备记录，每列是一项属性。

| 数据库概念 | 本体概念 |
|---|---|
| Table 表 | 可能是 Object Type 的数据来源 |
| Row 行 | 可能对应 Object Instance |
| Column 列 | Property 属性来源 |
| Primary Key 主键 | 对象标识基础 |
| Foreign Key 外键 | 对象关系的一种实现 |
| Constraint 约束 | 部分数据规则的实现 |

并非严格一一对应；业务对象可能由多张表提供数据，一个动作可能涉及多个系统。

### 2. SQL 基础操作

| 关键词 | 作用 | 业务需求 |
|---|---|---|
| SELECT | 查询字段 | 查看设备状态 |
| FROM | 指定数据来源 | 从设备表读取 |
| WHERE | 条件筛选 | 查找故障设备 |
| JOIN | 关联数据表 | 查看设备对应任务 |
| GROUP BY | 分组统计 | 各车间故障数量 |
| HAVING | 筛选分组结果 | 故障超过三台的车间 |
| ORDER BY | 排序 | 按故障严重程度排序 |
| INSERT | 新增记录 | 新建工单记录 |
| UPDATE | 修改记录 | 更新维修状态 |
| DELETE | 删除记录 | 删除符合条件的数据 |

现阶段重点理解前七个查询相关关键词。生产数据的增删改通常应通过受控接口，不应让 Agent 直接生成 SQL 修改生产库。

### 3. 动手体验 SQL 查询

```sql
SELECT * FROM equipment
WHERE status = 'FAULT';
```

结果：EQ-002 和 EQ-005 两条故障设备记录。明确查询无需大模型推理。

[打开 SQL 查询模拟器](interactive/P0-02/sql.html)（状态筛选、温度滑块、动态 SQL 与查询结果；教学模拟数据，不连接真实库。）

## 三、主键、外键与 JOIN：建立数据关系

### 1. Primary Key 主键

唯一标识一条数据库记录的字段或字段组合。不能重复、不能为空；某表主键唯一并不代表企业全局唯一。

### 2. Foreign Key 外键

外键约束一张表的字段引用另一张表或同表中有效的记录。例如生产任务表的 equipment_id 引用设备表的 equipment_id。

![主外键关联](assets/P0-02/04-keys.svg)

| task_id (PK) | order_id | equipment_id (FK) |
|---|---|---|
| T-001 | O-101 | EQ-001 |
| T-002 | O-102 | EQ-002 |
| T-003 | O-103 | EQ-002 |

本体 Link 可以通过主外键、关联表与查询逻辑实现。如果任务与设备是多对多关系，应增加关联表，记录 task_id、equipment_id，必要时还包括工序、分配状态和使用时间。

![多对多关系](assets/P0-02/05-many.svg)

### 3. JOIN 关联查询

问题：EQ-002 故障，有哪些生产任务可能受影响？以下查询找出所有故障设备关联的任务。

```sql
SELECT t.task_id, t.order_id, e.name, e.status
FROM production_task AS t
JOIN equipment AS e
    ON t.equipment_id = e.equipment_id
WHERE e.status = 'FAULT';
```

| 代码 | 含义 |
|---|---|
| SELECT | 选择返回信息 |
| FROM production_task AS t | 以生产任务表为基础 |
| JOIN equipment AS e | 关联设备表 |
| ON t.equipment_id = e.equipment_id | 按编号建立关系 |
| WHERE e.status = 'FAULT' | 筛选故障设备相关任务 |

| 任务 | 订单 | 设备 | 状态 |
|---|---|---|---|
| T-002 | O-102 | 数控机床 B | 故障 |
| T-003 | O-103 | 数控机床 B | 故障 |

这是候选影响分析，实际是否延期需要核实排产、备用设备等信息。

### 4. INNER JOIN 与 LEFT JOIN

![JOIN 对比](assets/P0-02/06-join.svg)

INNER JOIN 仅保留匹配记录；LEFT JOIN 保留全部左表记录，右表无匹配则返回 NULL。实际 JOIN 会受重复键、条件及一对多关系影响，并不是简单集合运算。

例如暂存副本中 T-004 引用不存在的 EQ-999，INNER JOIN 会过滤它，LEFT JOIN 会保留并显示右表字段 NULL，从而发现关联缺失。此例假设尚未建立有效外键约束。

[打开 JOIN 关联查询模拟器](interactive/P0-02/join.html)

## 四、不同数据库之间到底怎么打通？

普通 JOIN 不会天然跨越独立数据库。ERP Oracle、MES MySQL、WMS SQL Server 等需要集成机制。以下五种方式可以组合，不是升级路线。

### 方式一：数据库直连

![数据库直连](assets/P0-02/07-direct.svg)

通过 JDBC、ODBC 或 Python 驱动，经授权读取不同数据库。接入直接，但与源库表结构耦合，复杂查询影响生产性能。优先只读账号、只读副本或受控查询服务，不给 AI 生产库管理权限。

### 方式二：API 接入

![API 接入](assets/P0-02/08-api.svg)

业务系统暴露接口，由数据服务聚合。你此前的售后维修智能体就是 Dify 调用中台 API，无需了解数据库存储。适合实时状态、受控动作和范围明确查询；批量历史分析若逐条调用接口可能效率低。

### 方式三：ETL / ELT 数据同步

![ETL 流程](assets/P0-02/09-etl.svg)

Extract 抽取；Transform 清洗、转换、统一字段和业务口径；Load 加载目标库。ELT 则先加载再利用目标平台转换。工具示例：DataX、Apache SeaTunnel、Apache NiFi。适合经营分析、历史统计和每日巡检。

### 方式四：CDC 实时增量同步

![CDC 流程](assets/P0-02/10-cdc.svg)

Change Data Capture 捕获数据库变更。例如 ERP 订单取消，可通过 MySQL Binlog、PostgreSQL WAL 等事务日志及 Debezium、Flink CDC 等组件捕获并传输变化，更新对象数据、触发规则。CDC 不等于绝对实时，也不天然保证跨系统事务一致性；需处理重复、延迟、顺序、断点恢复、结构变化。

### 方式五：联邦查询 / 数据虚拟化

![联邦查询](assets/P0-02/11-federated.svg)

不预先完整复制数据，而由统一查询引擎（例如 Trino）拆分、跨源计算与合并。适合不方便集中复制、临时跨源分析、统一 SQL 入口；仍需解决主数据、语义、权限、质量，性能取决于源库、网络及连接器。

| 技术 | 是否预先集中复制 | 时效性 | 主要用途 |
|---|---|---|---|
| 数据库直连 | 不一定 | 随源库查询 | 基础接入 |
| API | 不一定 | 随接口查询 | 查询、受控操作 |
| ETL | 通常需要 | 批次同步 | 清洗、分析 |
| ELT | 通常需要 | 取决于调度 | 大规模加工 |
| CDC | 通常同步变更或传递事件 | 近实时 | 状态更新、异常触发 |
| 联邦查询 | 不需要完整复制 | 查询时获取 | 跨数据源查询 |

FDE 落地应先调查数据中台、仓库、统一接口，优先复用；若没有，可从只读 API 与定时同步、小型分析库试点。不为了 AI 重建全部基础设施。

## 五、主数据管理（MDM）：识别同一个对象

![跨系统实体对齐](assets/P0-02/12-identity.svg)

ERP 的 ASSET-0182、MES 的 MACHINE-07、IoT 的 DEV-7098 可能是同一台数控机床：ERP 管理资产价值、MES 管理生产运行、IoT 采集传感器。也可能一台设备对应多个传感器，不能假定一一对应。没有统一标识，AI 可能误判为三台设备。

### 1. 主数据是什么？

主数据是跨部门、跨系统共享的核心实体数据。MDM 管理统一身份、质量、标准与维护责任，涉及匹配、去重、校验、合并与治理。

| 类型 | 内容 |
|---|---|
| 客户 | 编号、名称、组织 |
| 产品 | 编码、型号、规格 |
| 物料 | 编码、名称、单位 |
| 设备 | 编号、型号、所属组织 |
| 人员 | 工号、姓名、组织关系 |
| 供应商 | 编号、名称、资质 |

### 2. 统一标识映射表

不必修改所有历史系统编号，可建立 `equipment_id_mapping`：

| 统一设备 ID | 来源系统 | 原始 ID |
|---|---|---|
| EQ-001 | ERP | ASSET-0182 |
| EQ-001 | MES | MACHINE-07 |
| EQ-001 | IoT | DEV-7098 |
| EQ-002 | ERP | ASSET-0183 |
| EQ-002 | MES | MACHINE-08 |
| EQ-002 | IoT | DEV-7099 |

还应记录匹配依据、审核状态、生效时间、映射版本；原始 ID 若不全局唯一，纳入工厂、租户等命名空间。

### 3. AI 能否自动实体对齐？

![实体匹配与审核](assets/P0-02/13-resolution.svg)

唯一序列号、已验证规则优先；AI 或相似度算法发现候选重复对象、名称变体；不确定匹配由业务验证并处理冲突。两台设备同名不能证明是同一设备，错误合并可能影响生产、财务与安全。

## 六、Data Mapping：不只是字段名转换

| 层次 | 示例 |
|---|---|
| Identity Mapping 身份映射 | MACHINE-07 → EQ-001 |
| Field Mapping 字段映射 | machine_name → equipment.name |
| Value Mapping 值域映射 | F、03、停机故障 → FAULT |
| Relationship Mapping 关系映射 | MES 任务 → 本体生产任务 → 订单 |
| Semantic Mapping 业务语义映射 | 统一库存口径、状态与指标计算 |

### 1. 字段映射与数据来源

| 本体属性 | 来源 | 来源字段 | 转换逻辑 |
|---|---|---|---|
| equipment_id | 主数据平台 | global_id | 统一标识 |
| name | MES | machine_name | 名称标准化 |
| status | MES | run_status | 枚举转换 |
| temperature | IoT | sensor_temp | 校验与摄氏度转换 |
| purchase_price | ERP | asset_value | 币种和金额口径 |
| last_repair_date | EAM | repair_completed_at | 最近完成维修时间 |

![属性与语义映射](assets/P0-02/14-mapping.svg)

System of Record（权威记录系统）：资产原值以财务资产系统为准，运行状态以 MES 为准，实时温度以 IoT 为准。需要为关键属性定义权威来源与冲突处理，而不是无条件合并。

### 2. 语义映射为什么更难？

ERP 实物库存 100 件，WMS 可用库存 65 件，不一定是错误。假设同一时点、仓库及物料口径，库存类别互斥：实物 100 - 预留 20 - 质检冻结 10 - 不合格 5 = 可用 65。

![库存口径](assets/P0-02/15-inventory.svg)

| 属性 | 含义 |
|---|---|
| physical_quantity | 实物库存 |
| reserved_quantity | 已预留库存 |
| frozen_quantity | 冻结库存 |
| available_quantity | 可用库存 |
| defective_quantity | 不合格库存 |

实际计算规则由企业定义。**数据打通解决能否拿到数据，语义统一解决能否正确理解数据。**

## 七、数据治理：保证数据可信

| 维度 | 含义 | 制造业案例 |
|---|---|---|
| Completeness 完整性 | 必要数据是否缺失 | 任务无设备编号 |
| Uniqueness 唯一性 | 是否重复 | 设备重复登记 |
| Accuracy 准确性 | 是否符合事实 | 实际停机但显示运行 |
| Consistency 一致性 | 是否符合统一规则 | 订单取消任务仍执行 |
| Validity 有效性 | 格式和值域 | 未定义状态编码 |
| Timeliness 时效性 | 是否在有效时间 | 温度两小时未更新 |

![数据质量巡检（模拟）](assets/P0-02/16-quality.svg)

上述维度并非唯一分类；质量指标应定义检测范围、分母、阈值和可信参照。Metadata 元数据回答数据是什么、谁维护；Data Lineage 数据血缘回答来源与转换过程；Data Freshness 数据新鲜度回答截至时间及是否过期。Agent 的结论应附来源、更新时间及证据记录。

## 八、利用 SQL 主动发现业务问题

![异常类型](assets/P0-02/17-anomalies.svg)

数据质量异常：字段缺失、重复、无效编码、关系断裂。业务规则异常：订单取消仍生产、缺料仍排产。业务趋势异常：良率下降、故障率上升、交付周期变长。

### 案例一：发现重复记录

```sql
SELECT source_system, equipment_id, COUNT(*) AS record_count
FROM equipment_raw
GROUP BY source_system, equipment_id
HAVING COUNT(*) > 1;
```

假设暂存表保存当前快照而非历史版本。结果：MES MACHINE-07 两条；ERP ASSET-0183 三条。无需大模型。

### 案例二：发现关联缺失

```sql
SELECT t.task_id, t.equipment_id
FROM production_task AS t
LEFT JOIN equipment AS e
    ON t.equipment_id = e.equipment_id
WHERE e.equipment_id IS NULL;
```

结果：T-004 引用 EQ-999，无法匹配。若任务设备允许为空，需按业务定义区分未分配和错误引用。

### 案例三：跨系统业务状态冲突

![订单取消但仍生产](assets/P0-02/18-conflict.svg)

假设 ERP 和 MES 已同步至统一分析库，订单 ID 与状态口径已统一。

```sql
SELECT o.order_id, o.status AS order_status,
       t.task_id, t.status AS task_status
FROM erp_orders AS o
JOIN mes_tasks AS t ON o.order_id = t.order_id
WHERE o.status = 'CANCELLED' AND t.status = 'RUNNING';
```

O-102 已取消，T-002 仍在生产。仅为候选异常，需要核查取消生效、剩余工序例外及同步延迟。

### 案例四：物料不足风险

任务需求 100 件，可用库存 65 件，缺口 35 件。计算：可用量 = max(0, 实物库存 - 不可用库存)；缺口 = max(0, 剩余需求 - 可用量)。真实生产需考虑 BOM、在途、调拨、交期、多个任务竞争等。

[打开物料短缺规则模拟器](interactive/P0-02/material.html)

无需 AI 便可发现很多明确异常，AI 应在擅长的环节介入。

## 九、何时使用 SQL、规则、机器学习与大模型？

![异常检测技术选型](assets/P0-02/19-selection.svg)

| 问题 | 优先技术 | 大模型必要性 |
|---|---|---|
| 重复、缺失 | SQL / 质量规则 | 不必要 |
| 跨系统状态冲突 | SQL / 规则引擎 | 不必要 |
| 库存低于阈值 | 规则引擎 | 不必要 |
| 振动异常变化 | 时序 / 机器学习 | 不一定 |
| 良率下降 | 统计 / 机器学习 | 不一定 |
| 分析维修日志 | LLM / RAG | 适合 |
| 综合解释订单延期 | Agent + 数据工具 | 适合 |
| 探索未定义潜在关系 | AI 辅助探索 | 适合，需验证 |
| 自动调整生产计划 | 优化算法 + 规则 | AI 辅助，受控执行 |

### 主动发现不等于让大模型一直运行

![主动检测与 Agent 介入](assets/P0-02/20-monitor.svg)

定时任务或业务事件触发 SQL、规则或统计模型检测；命中后归档、去重、分级；简单异常直接通知，复杂异常才调用 Agent 查询关联对象、分析候选原因、给出建议。通过权限、审批和受控动作完成闭环并验证结果。这样可以减少 Token 消耗，与售后智能体的代码硬校验、互斥路由思想一致。

## 十、数据仓库、数据湖、数据中台与本体的区别

| 概念 | 核心职责 |
|---|---|
| Database 数据库 | 存储、查询与事务 |
| Data Warehouse 数据仓库 | 面向分析的整合与加工 |
| Data Lake 数据湖 | 多种类型及规模的数据存储 |
| Lakehouse 湖仓一体 | 结合数据湖和仓库的部分能力 |
| Data Platform 数据平台 / 中台 | 接入、计算、治理、共享服务 |
| Knowledge Graph 知识图谱 | 表达实体、事实及关系 |
| Ontology 本体 | 定义领域概念、关系与约束 |
| Operational Ontology 运营型本体 | 业务语义、状态、规则和受控动作 |
| Agent 智能体 | 理解任务、调用工具、分析、协同执行 |

![企业数据中台与本体架构](assets/P0-02/21-architecture.svg)

各产品能力可能重叠。数据中台侧重资产整合、加工与治理，本体侧重统一业务语义、关系、规则、动作复用。现有平台如果具备这些能力应直接复用，无需另建一套。本体是需要具备的一类架构能力，并非必须新增独立系统。实时查询、写回可以通过受控接口直接连接业务系统。

## 十一、Text-to-SQL 与本体智能体

Text-to-SQL 将自然语言转为 SQL，执行查询并解释结果。

![Text-to-SQL 与本体智能体对比](assets/P0-02/22-textsql.svg)

| 维度 | Text-to-SQL | 本体智能体 |
|---|---|---|
| 主要目的 | 自然语言查询 | 理解、分析及操作对象 |
| 依赖 | Schema、字段语义 | 对象、关系、规则及服务 |
| 输出 | 查询结果、统计分析 | 事实、影响、建议 |
| 跨系统 | 依赖集成或统一查询 | 依赖统一模型及集成 |
| 主动发现 | 需要调度检测 | 同样需要调度或事件 |
| 动作执行 | 查询本身不提供受控动作 | 可集成动作及权限 |
| 建设成本 | 通常较低 | 取决于建模与工程复杂度 |

二者并不冲突：Text-to-SQL 可以作为 Agent 的工具，完善的语义层也能支持复杂跨表分析。生产环境至少应有只读权限、表字段白名单、查询校验、脱敏、超时与资源限制。

## 十二、完整案例：制造业订单延期风险智能体

### 1. 定义业务对象

目标：主动检测订单风险，分析候选原因，通知责任人。

![订单风险业务模型](assets/P0-02/23-order-model.svg)

客户订单拆分生产任务；生产任务关联设备、人员、物料需求；物料需求对应物料，物料关联库存。

### 2. 接入并关联真实业务数据（教学模拟）

| ERP 订单 | 客户 | 剩余交付时间 | 状态 |
|---|---|---|---|
| O-101 | 客户 A | 5 天 | 生产中 |
| O-102 | 客户 B | 2 天 | 生产中 |
| O-103 | 客户 C | 1 天 | 生产中 |

| MES 任务 | 订单 | 设备 | 进度 |
|---|---|---|---:|
| T-001 | O-101 | EQ-001 | 80% |
| T-002 | O-102 | EQ-002 | 45% |
| T-003 | O-103 | EQ-002 | 30% |

EQ-001 正常、EQ-002 故障。T-001 与 T-003 物料满足需求，T-002 缺 35 件。

### 3. 运行异常检测规则

R01：剩余交期不超过 2 天且进度不足 50%；R02：关联设备故障；R03：物料可用量存在缺口。三条规则全部开启时，检测 3 单、命中 2 单、5 项异常信号（O-102 三项，O-103 两项）。阈值为教学示例，命中并不代表已确认延期或真实风险概率。

[打开订单风险检测模拟器](interactive/P0-02/risk.html)

### 4. Agent 介入并输出分析

订单 O-102 风险报告（模拟）：剩余 2 天、进度 45%。证据：MES 显示 EQ-002 故障、进度 45%；WMS 与需求数据表明缺 35 件；ERP 显示剩余 2 天。

![设备故障影响范围](assets/P0-02/24-impact.svg)

| 责任部门 | 建议措施 |
|---|---|
| 设备部门 | 核实故障及恢复时间 |
| 生产部门 | 评估备用设备与重新排产 |
| 仓储采购部门 | 核查 35 件缺口及到货时间 |
| 销售部门 | 根据确认的计划评估客户承诺 |

尚不能确认最终延期时间，不能断定设备故障是唯一根因；需要补充产能、工序、维修和供应计划信息。Agent 将分散事实转为具有业务意义的分析并推动协同，而非只回答问题。

## 十三、结合售后维修智能体项目

| 本节知识 | 已有项目实践 |
|---|---|
| 数据接入 | Dify 调用业务中台 API |
| 对象标识 | 产品、维修单标识 |
| 字段映射 | API 字段与会话变量 |
| 值域映射 | 25 个维修单状态识别处理 |
| 一致性 | 会话变量与中台状态核验 |
| 数据校验 | 代码节点硬校验 |
| 规则 | 押金、维修费、状态流转 |
| 异常分析 | Badcase 收集、定位、回归 |
| 受控执行 | 中台接口提交业务操作 |

![已有实践与能力拓展](assets/P0-02/25-practice.svg)

当前需要补充数据集成、主数据、SQL、后端服务。面试可用已有实践证明理解业务数据、状态管理与接口，但不能把尚未实施的跨系统数据工程或运营本体建设说成已完成项目经验。

## 十四、FDE 面试题及参考回答

### 问题一：十几个信息系统如何打通？

> 我会先梳理企业现有的信息系统、数据库、接口能力以及数据中台建设情况，优先复用现有数据资产，而不是直接重建。然后围绕一个具体的高价值业务场景，识别所需的订单、设备、物料、人员等业务对象，根据实时性和数据规模要求选择 API、ETL、CDC 或联邦查询等接入方式。数据接入后建立统一对象标识、主数据映射、字段及状态转换规则，明确权威来源和质量要求。最后通过统一数据服务或本体服务向 Agent 提供跨系统数据，并实施权限控制、数据血缘追踪和质量监控。

### 问题二：如何让 AI 主动发现企业问题？

> 我会区分数据质量异常、确定性业务异常和开放性业务分析。缺失、重复、状态冲突用 SQL、规则引擎和定时任务；设备趋势、良率变化用统计或机器学习。需要调查的复杂异常再触发 Agent，查询关联对象、分析候选原因、评估影响范围、提出建议。真实业务变更通过受控接口、权限校验和必要人工审批完成闭环。

### 问题三：有数据中台为什么还需要本体？

> 数据中台解决数据接入、整合、计算、质量与共享，本体解决业务语义、关系及规则和动作复用。已有成熟中台可在其上建设轻量本体服务或扩展已有平台能力。本体不是必须采购的独立产品，而是一种可以逐步建设和复用的业务建模能力。

## 十五、随堂测试

[打开 SQL 与数据映射测试](interactive/P0-02/quiz.html)（8 题，每题 12.5 分，实时解析与评分。）

**第 1 题：** ERP 使用 Oracle，MES 使用 MySQL，能否默认普通 JOIN 直接关联？

A. 可以  
B. 不一定，需要数据集成或跨源查询机制  
C. 必须重开发  
D. 只要大模型即可

**第 2 题：** 同一台设备有不同编号，优先解决什么？

A. 向量数据库  
B. 更大模型  
C. 主数据管理与统一身份映射  
D. 三个 Agent

**第 3 题：** 发现任务引用不存在的设备，使用什么查询？

A. INNER JOIN  
B. DELETE  
C. LEFT JOIN 并检查右表 NULL  
D. 微调

**第 4 题：** ERP 实物库存 100，WMS 可用库存 65，说明什么？

A. WMS 必错  
B. ERP 必错  
C. 选择较大值  
D. 先核实定义、时间与业务口径

**第 5 题：** 捕获订单状态变化并尽快触发异常检测，可考虑什么？

A. CDC 或业务事件  
B. 每年全量导出  
C. 仅 RAG  
D. 增加 Prompt 长度

**第 6 题：** 明确异常检测规则必须调用大模型吗？

A. 必须  
B. 不必，优先确定性规则  
C. 必须多智能体  
D. 必须图数据库

**第 7 题：** 已有完善的数据中台，如何建设本体智能体？

A. 推翻系统  
B. 购买所有技术产品  
C. 复用现有能力，按需补足本体  
D. Agent 独立直连生产库

**第 8 题：** Agent 发现订单可能延期，能否直接修改生产计划？

A. 可以，模型已判断  
B. Prompt 写权限即可  
C. 通过受控动作及必要审批  
D. 先删除旧任务

### 答案与解析

| 题号 | 答案 | 解析 |
|---|---|---|
| 1 | B | 普通 JOIN 需要统一可访问的查询环境；跨源需要集成、连接器或联邦查询。 |
| 2 | C | 确认记录是否对应同一实体，建立可信统一标识。 |
| 3 | C | LEFT JOIN 保留左表记录，可识别右表未匹配。 |
| 4 | D | 实物库存与可用库存可能是不同指标。 |
| 5 | A | 变更或业务事件触发处理，同时考虑延迟与可靠性。 |
| 6 | B | SQL、代码或规则引擎适合确定性规则，模型按需介入。 |
| 7 | C | 重点是业务语义和能力复用。 |
| 8 | C | 真实变更需服务端权限、业务约束、审批及审计。 |

## 十六、本节核心知识总结

| 概念 | 一句话记忆 |
|---|---|
| SQL | 查询与操作关系型数据 |
| Primary Key | 唯一标识记录 |
| Foreign Key | 约束引用关系 |
| JOIN | 组合查询相关数据 |
| API | 标准接口访问数据与业务能力 |
| ETL / ELT | 跨系统抽取、加载和转换 |
| CDC | 捕获数据变化 |
| 联邦查询 | 统一入口访问不同数据源 |
| MDM | 统一核心实体及标准 |
| Entity Resolution | 判断不同记录是否同一实体 |
| Data Mapping | 源数据与目标模型对应 |
| Semantic Mapping | 统一数据背后的含义 |
| Data Quality | 保证数据符合质量要求 |
| Data Lineage | 追踪来源和加工 |
| Text-to-SQL | 自然语言转 SQL |
| Ontology | 统一业务语义模型 |

![P0 核心逻辑](assets/P0-02/26-summary.svg)

**本体让数据具有业务含义，SQL 和数据工程让业务模型拥有真实数据，后端服务让数据与业务能力能够被 Agent 安全地使用。**

## 十七、课程进度

（第二课归档时的进度）P0：第一课已归档；第二课已确认并归档；第三课 Python 与 FastAPI 尚未编写。下一课将学习如何封装统一业务对象、跨系统查询、异常规则为 Agent 可调用服务。

---

*第二课完。后续经确认的课程将在此处继续追加。*


---

# 第三课｜Python 与 FastAPI：本体服务的工程实现

前两课已经解决了业务抽象和真实数据关联。但 Agent 怎样使用这些对象、查询关系、执行规则并完成真实业务操作？需要统一业务服务层 Ontology Service。第三课从产品架构走向工程实现。

**学习目标：** 看懂简单的 Python 后端项目；理解 API 工作机制；将数据库中的业务能力封装成 Agent 工具；理解权限、规则和动作链路。沿用制造业订单延期案例，不要求马上成为专业后端工程师，而要能理解架构、设计接口、借助 AI Coding 验证原型。

![P0 学习路线](assets/P0-03/01-roadmap.svg)

## 一、为什么需要 Python 后端？Dify 不就可以了吗？

你已经可以使用 Dify 构建复杂工作流、调用 API、通过代码节点硬校验。随着 AI 应用增多，若每个 Agent 独立实现数据查询、映射和规则，会出现重复维护。

![场景专用工作流：共享逻辑重复实现](assets/P0-03/02-workflow.svg)

单个项目这样做完全可行，但例如 20 个 Agent 中有 10 个需要库存计算，规则修改就可能要调整多个工作流。将共享能力下沉到后端后，可以一次封装、多场景复用。

![共享本体服务：一次封装，多场景复用](assets/P0-03/03-shared.svg)

| 能力 | Dify / Agent | Python / 业务后端 |
|---|---|---|
| 自然语言理解、意图识别 | 主要负责 | 辅助 |
| 对话上下文、模型调用 | 主要负责 | 按需存储或调用 |
| 任务编排 | AI 场景编排 | 确定性业务执行 |
| 数据库查询 | 调用工具 | 共享查询能力 |
| 业务规则 | 场景级规则 | 权威共享规则 |
| 权限校验 | 应用及流程访问 | 服务端业务授权 |
| 事务处理 | 不作为核心事务层 | 负责或委托原业务系统 |
| 业务动作 | 发起调用 | 校验、执行、审计 |

不是所有 Dify 代码节点都要迁移。共享复用、复杂计算、安全控制或独立维护才值得下沉。**Agent 负责思考和编排，业务服务负责可靠提供数据和执行操作。**

## 二、Python、FastAPI、Uvicorn 分别是什么？

![Python Web 服务调用栈](assets/P0-03/04-stack.svg)

| 技术 | 是什么 | 作用 |
|---|---|---|
| Python | 编程语言 | 业务逻辑 |
| FastAPI | Python Web 框架 | 暴露 HTTP API |
| Uvicorn | ASGI 服务器 | 运行 Web 应用 |
| Pydantic | 数据建模与校验库 | 约束输入输出 |
| SQLAlchemy | SQL 工具包及 ORM | 数据库访问 |
| SQLite | 轻量关系型数据库 | 本地教学原型 |
| MySQL / PostgreSQL | 关系型数据库 | 业务数据 |
| Docker | 容器技术 | 打包应用和环境 |

FastAPI 根据类型声明处理参数、校验数据，并生成 OpenAPI 定义和交互式文档。它不是本体引擎或 Agent 框架，也可用 Java Spring Boot、Go 实现同样架构。

## 三、Python 基础：现阶段必须看懂哪些东西？

### 1. 变量与数据类型

```python
order_id = "O-102"
remaining_days = 2
progress = 45.0
equipment_fault = True
material_shortage = 35
```

| 类型 | 含义 | 业务例子 |
|---|---|---|
| str | 字符串 | 订单编号 |
| int | 整数 | 数量、天数 |
| float | 浮点数 | 温度、进度 |
| bool | 布尔 | 是否故障 |
| list | 列表 | 多个订单 |
| dict | 字典 | 对象属性 |
| None | 空值 | 未知状态 |

这与产品需求中的字段类型、Dify 变量类型相通。

### 2. 字典与列表

```python
order = {"order_id": "O-102", "remaining_days": 2, "progress": 45,
         "equipment_fault": True, "material_shortage": 35}
orders = [{"order_id": "O-101", "progress": 80},
          {"order_id": "O-102", "progress": 45},
          {"order_id": "O-103", "progress": 30}]
```

![List 与 Dict：结构化业务对象](assets/P0-03/05-list-dict.svg)

字典只是程序数据结构，不自动具有本体语义、对象身份或关系约束。

### 3. Function —— 函数

函数封装可复用逻辑。将上一课的订单风险规则写成函数：

```python
def detect_risk(order):
    risks = []
    if order["remaining_days"] <= 2 and order["progress"] < 50:
        risks.append("临期低进度")
    if order["equipment_fault"]:
        risks.append("设备故障")
    if order["material_shortage"] > 0:
        risks.append("物料短缺")
    return risks
```

![确定性业务函数](assets/P0-03/06-function.svg)

输入和规则相同，结果相同，不需要模型参与。这是确定性业务逻辑。

### 4. Python 业务函数执行模拟器

<!-- widget:pyfunc -->

[打开独立交互实验](interactive/P0-03/pyfunc.html)

Dify 代码节点已经在做类似工作，下一步是将函数封装为独立服务。

## 四、API 究竟是什么？

API 是软件之间约定好的能力调用方式。普通 Python 函数在程序内调用，HTTP API 则允许其他应用通过网络调用。

![函数调用与 HTTP API](assets/P0-03/07-api.svg)

### 1. HTTP 请求组成

```http
GET /orders/O-102 HTTP/1.1
Host: ontology-service.example
Authorization: Bearer <access_token>
```

| 概念 | 含义 | 示例 |
|---|---|---|
| Method | 请求方法 | GET |
| URL | 访问地址 | /orders/O-102 |
| Path Parameter | 路径参数 | O-102 |
| Query Parameter | 查询参数 | ?status=RUNNING |
| Header | 请求头 | Authorization |
| Body | 请求体 | JSON 业务参数 |
| Status Code | 响应状态码 | 200 |
| Response | 响应内容 | 订单数据 |

访问凭证不应由模型编造，也不应写进 Prompt。

### 2. HTTP 方法

| 方法 | 常见语义 | 示例 |
|---|---|---|
| GET | 读取 | 查询设备 |
| POST | 创建或提交处理 | 创建工单 |
| PUT | 创建或整体替换 | 更新设备档案 |
| PATCH | 部分修改 | 更新工单优先级 |
| DELETE | 删除 | 删除允许删除的草稿 |

![读取与业务变更](assets/P0-03/08-read-action.svg)

Read API 需要访问授权、范围控制与脱敏；Action API 还需要业务校验、幂等、审计和必要审批。GET 也可能泄露敏感数据，POST 也可以只读；安全取决于接口实现。

### 3. HTTP 状态码

| 状态码 | 含义 | Agent 处理 |
|---|---|---|
| 200 | 成功 | 使用真实数据 |
| 201 | 已创建 | 获取工单编号 |
| 400 | 请求不合理 | 检查内容 |
| 401 | 未认证 | 处理认证 |
| 403 | 无权限 | 拒绝或走授权流程 |
| 404 | 不存在 | 核实编号 |
| 409 | 业务冲突 | 重新读取状态 |
| 422 | 参数校验失败 | 修正参数 |
| 429 | 频率超限 | 退避重试 |
| 500 | 内部错误 | 记录并降级 |
| 503 | 暂不可用 | 按策略重试 |

只有后端确认动作成功并返回可信业务结果，Agent 才能告知用户操作完成。

## 五、FastAPI：如何将业务函数变成接口？

```python
from fastapi import FastAPI
app = FastAPI()

@app.get("/health")
def health_check():
    return {"status": "ok"}
```

导入框架，创建 app，用装饰器注册 GET 路由，函数返回值被转换为 HTTP 响应。健康检查只证明应用可响应，不意味着所有下游健康。

### 在 Mac 上运行第一个服务

Python 3.10+，在新目录执行：

```bash
mkdir ontology-demo
cd ontology-demo
python3 -m venv .venv
source .venv/bin/activate
python -m pip install "fastapi[standard]"
```

将代码保存到 `main.py`，执行 `python -m uvicorn main:app --reload`，打开 http://127.0.0.1:8000/docs 体验 Swagger UI。

### Swagger API 接口调试模拟器

<!-- widget:api3 -->

[打开独立交互实验](interactive/P0-03/api3.html)

输入 O-102 查询风险，再试 O-999 查看 404。FDE 无需等待前端即可联调接口。

## 六、Pydantic 与 Schema：规范业务对象和接口

合法 JSON 不一定符合业务结构，例如：

```json
{"order_id":"O-102","remaining_days":"两天","progress":145,"equipment_fault":true,"material_shortage":-35}
```

```python
from pydantic import BaseModel, Field
class Order(BaseModel):
    order_id: str = Field(min_length=1)
    remaining_days: int
    progress: float = Field(ge=0, le=100)
    equipment_fault: bool
    material_shortage: int = Field(ge=0)
```

BaseModel 定义结构，Field 约束属性，ge 和 le 分别表示大于等于、小于等于。剩余天数可为负数以表示逾期。FastAPI 将 Pydantic 请求结构纳入接口文档。

![数据结构、业务规则与权限](assets/P0-03/09-schema.svg)

| 校验项 | 负责方 |
|---|---|
| 设备编号为字符串、进度 0–100 | Schema |
| 设备真实存在、是否允许报修 | 业务服务 |
| 是否重复工单、是否有权限 | 业务服务 |

Pydantic 可以自定义校验，但涉及实时数据库状态、事务、权限的规则通常由业务服务负责。

### Schema 数据校验实验

<!-- widget:schema3 -->

[打开独立交互实验](interactive/P0-03/schema3.html)

结构化输出只是第一道约束，不是最后一道安全防线。

## 七、Python 如何连接数据库？

假设 ERP、MES、WMS 已同步到统一分析库，Python 驱动执行 SQL 并将结果映射为本体对象。

![Python 与 SQL 的查询链路](assets/P0-03/10-repository.svg)

```python
import sqlite3

def get_equipment(equipment_id):
    conn = sqlite3.connect("factory.db")
    conn.row_factory = sqlite3.Row
    try:
        row = conn.execute(
            "SELECT equipment_id, name, status FROM equipment WHERE equipment_id = ?",
            (equipment_id,)
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()
```

假设数据库及设备表已建立。connect 连接数据库，execute 执行 SQL，`?` 为参数占位符，fetchone 获取一条记录，dict 转换为字典，close 释放连接。

### 参数化 SQL 与 ORM

不要直接将用户输入拼接入 SQL，使用驱动参数绑定避免 SQL 注入。参数绑定保护数据值，并不替代访问权限、动态表名白名单和资源限制。ORM 将程序对象与关系型记录关联，常用 SQLAlchemy。

![直接 SQL 与 ORM 对比](assets/P0-03/11-orm.svg)

ORM 不等于本体：本体还需要业务语义、跨系统关系、规则、动作和治理。现阶段先掌握 SQL。

## 八、如何设计一个真正的本体服务？

![Ontology Service 参考分层](assets/P0-03/12-service.svg)

### 1. 参考目录结构

```text
ontology-service/
├── main.py                 # 应用入口
├── requirements.txt        # 依赖
├── .env.example            # 环境变量示例
├── app/
│   ├── api/                # 接口
│   ├── models/             # Pydantic 模型
│   ├── services/           # 业务逻辑
│   ├── repositories/       # 数据查询
│   ├── adapters/           # 外部系统适配
│   ├── rules/              # 规则
│   ├── actions/            # 动作
│   ├── security/           # 认证授权
│   └── audit/              # 审计
└── tests/                  # 自动化测试
```

这是参考目录而非 FastAPI 强制规范；第一版可以只有 main.py。

| 本体能力 | 工程实现 |
|---|---|
| Object | Python 类 / Pydantic Model |
| Property | 字段与类型约束 |
| Link | SQL JOIN、关联表、关系查询函数 |
| State | Enum、状态字段、状态机 |
| Rule | Python 函数、SQL、规则引擎 |
| Action | 业务服务函数及 API |
| Mapping | Repository、Adapter、转换函数 |
| Governance | 认证、授权、事务、审批、审计 |

这是一种工程映射，而非唯一实现。没有 Palantir 也可建设轻量业务本体服务。

## 九、完整的最小可运行 Demo

使用内存模拟数据，不接企业数据库，不引入大模型。目标是跑通 API 链路。保存为 `main.py`（课程包内同时提供 [可运行示例](examples/P0-03/main.py) 和 [运行说明](examples/P0-03/README.md)）。

```python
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
```

| GET 接口 | 业务能力 |
|---|---|
| `/orders/{order_id}` | Object 对象查询 |
| `/orders/{order_id}/risks` | Rule 风险检测 |
| `/equipment/{equipment_id}/orders` | Link 关系查询 |
| `/risks/orders` | Scan 批量检测 |

```bash
curl http://127.0.0.1:8000/equipment/EQ-002/orders
curl http://127.0.0.1:8000/risks/orders
```

第一个返回 `["O-102", "O-103"]`；第二个返回：

```json
[{"order_id":"O-102","risks":["临期低进度","设备故障","物料短缺"]},
 {"order_id":"O-103","risks":["临期低进度","设备故障"]}]
```

当前仅是原型：内存数据、无鉴权、无版本管理、无持久化动作及审计，不可直接用于生产。动作实验是独立前端模拟，并非此 Demo 的真实接口。

## 十、受控 Action：Agent 如何执行真实业务操作？

Agent 发现 EQ-002 故障后可以提出创建维修工单，但不能直接修改数据库。

| 动作契约 | 内容 |
|---|---|
| Action Name | CreateMaintenanceOrder |
| Target Object | Equipment |
| API | POST /actions/create-maintenance-order |
| Input | 设备编号、故障描述、优先级 |
| Authorization | 授权维修人员或服务身份 |
| Precondition | 设备存在，状态符合报修规则 |
| Approval | 按企业风险策略判断 |
| Idempotency | 防止同一次请求重复创建 |
| Execution | 调用维修业务系统 |
| Output | 工单编号、业务状态 |
| Audit | 操作人、时间、参数、结果 |

![受控 Action 执行链路](assets/P0-03/13-action.svg)

### 幂等性 Idempotency

网络超时时，维修系统可能已经创建成功。重试如果没有防护，就可能产生两张相同工单。

![幂等保护：同一逻辑请求只产生一次效果](assets/P0-03/14-idempotency.svg)

真实幂等键需要绑定身份、动作、请求参数，通过持久化、唯一约束、事务处理并发。同键不同参数应拒绝；不同请求试图为同一故障创建重复工单还需要业务防重复。

### 受控 Action 执行模拟器

<!-- widget:action3 -->

[打开独立交互实验](interactive/P0-03/action3.html)

实验顺序：未审批执行 → 勾选审批创建 → 保持请求键重复执行 → 更换请求键但保持设备 → 切换只读身份。观察 403、201、200、409、403 和工单数量。可信服务端工程约束才是可靠护栏。

## 十一、如何让 Dify 调用本体服务？

![Dify 的三种接入方式](assets/P0-03/15-dify-integration.svg)

| 接入方式 | 实现 | 适合场景 |
|---|---|---|
| HTTP Request | URL、参数、方法 | 固定业务工作流 |
| Custom Tool | 导入结构化 API 定义 | Agent 按需调用 |
| MCP | 暴露为 MCP 工具 | 跨客户端复用 |

第一版直接使用 HTTP Request 即可。MCP 不是必要条件，普通 FastAPI 不会自动成为 MCP 服务。

### Dify 节点配置示例

- GET `http://ontology-service:8000/orders/{{order_id}}/risks`
- Header: `Accept: application/json`；生产环境另需 `Authorization: Bearer 服务凭证`。
- 变量：order_id = O-102，String。
- Response: `{"order_id":"O-102","risk_count":3,"risks":["临期低进度","设备故障","物料短缺"]}`。

地址与凭证按部署配置，前面 Demo 未实现认证。

![订单风险查询工作流](assets/P0-03/16-dify-flow.svg)

404 核实对象，403 不盲目重试，写操作超时核查真实执行状态。

## 十二、Docker 与部署

127.0.0.1 指向调用方本机或网络命名空间。Dify 在另一个容器中时，不能默认访问宿主机的 127.0.0.1。

![本地开发与容器网络](assets/P0-03/17-docker.svg)

同一可互通 Docker 网络可通过正确配置的服务名称访问，如 `http://ontology-service:8000`。FastAPI 需要监听可访问地址，Dify 出站代理和安全策略应允许相应访问，不应随意关闭安全机制。

| 概念 | 作用 |
|---|---|
| Port | 区分网络服务 |
| Environment Variable | 数据库地址、凭证配置 |
| Virtual Environment | Python 依赖隔离 |
| Docker Image | 应用和环境打包 |
| Docker Container | 镜像运行实例 |
| Docker Compose | 多容器与网络配置 |
| Reverse Proxy | 统一入口、HTTPS |
| Logging | 运行与错误记录 |
| Monitoring | 健康、延迟、异常率 |

已有 Dify、Ollama 本地部署基础，下一步学习独立 Python 服务。

## 十三、如何实现真正的主动式 Agent？

`GET /risks/orders` 可以扫描风险，但不会自动运行。由定时任务或业务事件触发检测。

![主动式 Agent：触发、检测、处理](assets/P0-03/18-event.svg)

Cron、独立调度器、企业调度平台可以定期执行；业务事件或 CDC 可触发检测。复杂异常再通过 API 触发 Dify。

### 主动式 Agent 执行链路实验

<!-- widget:event3 -->

[打开独立交互实验](interactive/P0-03/event3.html)

主动性来自调度与事件机制，智能性来自分析与推理，可靠性来自确定性的工程控制。

## 十四、企业级 AI 后端如何测试与验收？

![企业级 AI 分层测试](assets/P0-03/19-test.svg)

| 测试场景 | 预期结果 |
|---|---|
| 存在订单 / 不存在订单 | 200 / 404 |
| 进度 145% | 拒绝 |
| 剩余 2 天、进度 45% | 命中规则 |
| 设备正常 | 不触发故障预警 |
| 未授权创建工单 | 403 |
| 相同请求重复提交 | 不重复创建 |
| 数据库不可用 | 明确错误，不编造 |
| 写入时网络超时 | 核查执行结果 |
| 越权请求 | 服务端拒绝 |

```python
from main import ORDERS, detect_risk

def test_order_102_risk():
    result = detect_risk(ORDERS["O-102"])
    assert len(result) == 3
    assert "设备故障" in result
    assert "物料短缺" in result

def test_order_101_no_risk():
    assert detect_risk(ORDERS["O-101"]) == []
```

保存为 test_main.py，执行 `python -m pip install pytest`、`python -m pytest -q`。示例仅覆盖部分规则；正式系统还要边界、异常、并发、权限测试。

| 验收维度 | 指标 |
|---|---|
| 数据可靠性 | 映射正确率、时效性 |
| 规则可靠性 | 测试通过率、误报漏报率 |
| 接口可靠性 | 成功率、P95 响应时间 |
| Agent 能力 | 工具选择、参数准确率 |
| 业务安全 | 越权拦截、重复执行防护 |
| 业务价值 | 排查时间、响应时间、闭环率 |
| 运行成本 | 模型调用、Token、基础设施成本 |

## 十五、结合自己的售后维修智能体项目

现有约 107 个工作流节点、25 个维修单状态、押金、备品、寄送、维修费等复杂流程，通过业务中台 API、会话变量、代码节点进行处理和校验。

| 现有实践 | 可拓展方向 |
|---|---|
| Dify 会话变量 | Pydantic 业务对象 |
| API 字段处理 | Adapter |
| 25 个维修状态 | Enum、状态机、查询服务 |
| 代码硬校验 | Rule Service |
| 流程分支 | 业务状态与条件服务 |
| 费用及押金查询 | 统一查询 API |
| 提交维修申请 | Action Service |
| Badcase 回归 | API 测试 + Agent 评测 |
| Dify 本地部署 | Python 服务容器化 |

![从现有售后项目到共享业务服务](assets/P0-03/20-after-sales.svg)

不建议仅为学习重构既有项目。未来按需提取共享能力，不代表现有项目已实施这些改造。

## 十六、FDE 面试题与参考回答

### 问题一：无法使用 Palantir，如何建设本体智能体？

先复用企业数据中台、业务系统和 API，围绕高价值场景定义订单、设备、物料、人员对象并完成跨系统映射。第一阶段可用关系型数据库、Python 与 FastAPI 封装对象查询、关系追踪、规则及受控动作。上层 Dify 或其他框架负责任务理解和工具调用，按需扩展图数据库、事件机制与本体管理。

### 问题二：为什么不将全部逻辑放在 Dify？

单场景快速实现可行，多个 Agent 重复维护规则会增加成本及一致性风险。跨场景能力下沉后端，Dify 负责 AI 任务编排，权威规则、权限和事务由业务系统负责。

### 问题三：如何保证 Agent 不错误修改企业数据？

区分读取与动作、最小权限。业务变更通过受控 Action API，服务端认证、授权、参数校验、状态约束、幂等、审批、审计。超时及状态变化时核查真实执行结果，避免重复提交和误报。

### 问题四：没有完整后端研发经历如何胜任 FDE？

已有企业 AI 应用落地经验：需求、复杂工作流、RAG、API、状态管理、代码校验、评测。正在补充 SQL、Python、FastAPI、容器部署，通过 AI Coding 原型验证，与研发及业务团队协作交付。真实区分原型与生产实践，不夸大未实施的技术。

## 十七、P0 综合实战项目规划

**Manufacturing Ontology Agent｜制造业订单交付风险智能体**

![P0 综合实战项目参考架构](assets/P0-03/21-project.svg)

| 阶段 | 内容 |
|---|---|
| 01 业务模型 | 订单、任务、设备、物料、库存 |
| 02 模拟数据库 | ERP、MES、WMS 正常与异常数据 |
| 03 FastAPI | 查询、关系、规则、受控动作 |
| 04 Dify 接入 | 自然语言、风险分析、工具调用 |
| 05 主动发现 | 调度、事件、异常处理 |
| 06 可视化工作台 | 看板、关系、证据、处理进度 |
| 07 测试部署 | 接口、Agent、权限、容器化 |

这是后续实战规划，尚非已完成的制造业生产项目。

## 十八、随堂测试

### Python 与 FastAPI 课程测试

<!-- widget:quiz3 -->

[打开独立交互实验](interactive/P0-03/quiz3.html)

### 静态题目与答案解析

以下保留 Markdown 可读版本，建议先操作交互测验。

**1. 为什么企业需要将部分 Dify 业务逻辑下沉到后端？**

- A. 因为 Dify 无法调用 API
- B. 为了复用共享业务能力，并统一规则与治理
- C. 因为所有 AI 应用必须使用 Python
- D. 为了增加工作流节点数量

答案：B。共享服务减少跨 Agent 重复开发，统一维护业务逻辑。

**2. Python、FastAPI 和 Uvicorn 的正确关系是什么？**

- A. 三者都是数据库
- B. FastAPI 是编程语言
- C. Python 是语言，FastAPI 是 Web 框架，Uvicorn 是 ASGI 服务器
- D. Uvicorn 是大模型

答案：C。分别负责业务代码、Web 应用框架和服务运行。

**3. Pydantic 已确认设备编号为合法字符串，是否证明设备真实存在？**

- A. 是
- B. 否，还需要查询权威业务数据
- C. 只需要修改 Prompt
- D. 使用图数据库就一定存在

答案：B。Schema 校验不代表业务事实正确。

**4. Agent 创建工单后发生网络超时，应该怎么办？**

- A. 立刻用新请求无限重试
- B. 直接告诉用户创建成功
- C. 检查实际执行状态，使用幂等机制进行受控重试
- D. 删除原工单

答案：C。超时不代表未执行，需要避免重复操作。

**5. FastAPI 自动生成的 OpenAPI 文档是否意味着接口已经具有完善的业务权限控制？**

- A. 是，文档会自动完成授权
- B. 是，只要使用 Pydantic
- C. 否，需要额外实现认证和业务授权
- D. 只需要增加 Token 上限

答案：C。接口定义、校验和权限是不同能力。

**6. Dify 容器访问另一个 FastAPI 容器时，为什么不能默认使用 127.0.0.1？**

- A. 因为 FastAPI 不支持 HTTP
- B. 因为 127.0.0.1 通常指向调用方自己的网络环境
- C. 因为必须使用公网域名
- D. 因为必须使用 MCP

答案：B。容器通常有独立网络环境。

**7. 每小时检测一次订单状态，需要让大模型始终运行吗？**

- A. 需要
- B. 需要多个模型轮流运行
- C. 不需要，可由定时任务和确定性规则检测，再按需触发 Agent
- D. 只能让用户手动提问

答案：C。主动触发来自调度与事件机制。

**8. 没有 Palantir、图数据库和 MCP，是否仍能开发轻量级本体服务？**

- A. 不能
- B. 可以，通过业务建模、关系型数据库和受控 API 实现核心能力
- C. 只能做知识库问答
- D. 必须先完成模型微调

答案：B。本体能力不绑定特定平台、存储或协议。

**9. 企业级 Action 最终应该由谁决定是否允许执行？**

- A. 大模型
- B. 用户输入的角色字段
- C. 受信任的业务后端，依据真实身份、权限和业务状态校验
- D. Dify 的文字输出节点

答案：C。模型提出请求，可信系统控制执行权。

**10. 本体服务中的 Repository 层主要负责什么？**

- A. 生成用户对话
- B. 数据库访问和数据记录获取
- C. 训练大模型
- D. 设计页面配色

答案：B。Repository 封装数据访问细节。

## 十九、本节核心知识总结

| 概念 | 一句话记忆 |
|---|---|
| Python | 编写业务逻辑的语言 |
| Function | 封装可复用逻辑 |
| FastAPI | 将 Python 能力暴露为 Web API |
| Uvicorn | ASGI Web 应用服务器 |
| Pydantic | 定义及校验结构化数据 |
| Schema | 数据结构及约束 |
| API | 软件能力调用契约 |
| OpenAPI | 标准化描述 HTTP API |
| Swagger UI | 可视化调试 API |
| ORM | 程序对象和数据库映射 |
| Repository | 数据访问封装 |
| Adapter | 外部系统适配 |
| Service | 共享业务逻辑 |
| Action | 有业务语义和约束的操作 |
| Idempotency | 避免非预期重复效果 |
| Authentication | 验证身份 |
| Authorization | 判断操作权限 |
| Transaction | 明确边界内保证操作一致性 |
| Docker | 打包运行环境 |
| Unit Test | 验证独立代码逻辑 |

官方资料：[Python 教程](https://docs.python.org/3/tutorial/)、[FastAPI 教程](https://fastapi.tiangolo.com/tutorial/)、[Dify 文档](https://docs.dify.ai/)。

## 二十、P0 三节课程最终知识架构

![P0 核心知识架构](assets/P0-03/22-summary.svg)

**本体定义业务，数据工程连接事实，后端服务封装能力，Agent 理解任务并调用能力，治理体系保障真实业务安全。**

## 二十一、课程学习进度

P0 01–03 已归档，P1 04–06、P2 07–08 待学习。下一课：规则引擎、事件驱动与定时任务——如何让企业级 Agent 真正主动工作。

---

*第三课完。后续课程经确认后继续追加。*




---

# P1-04｜规则引擎、事件驱动与定时任务

> 如何让企业级 Agent 真正主动工作


前三课已经完成业务对象建模、跨系统数据映射、Python 与 FastAPI 服务封装。现在要让企业在没有用户提问的情况下主动发现数据与业务异常。本节仍使用制造业订单交付风险案例。主动性并不是大模型一直运行，而是由工程触发机制启动检测，复杂问题再调用 Agent。
![从被动到主动](assets/P1-04/01-reactive.svg)
## 一、主动式 Agent 的本质是什么？
主动式 Agent 是具备主动触发、持续感知、业务分析和反馈闭环的应用架构，不是一种特殊的大模型。
![主动式 Agent 的五个核心能力](assets/P1-04/02-five.svg)
| 能力 | 解决的问题 | 是否必须使用大模型 |
|---|---|---|
| Trigger | 什么时候启动任务 | 否 |
| Detect | 是否出现异常 | 否 |
| Reason | 如何理解复杂业务问题 | 视情况 |
| Act | 如何执行处理措施 | 否 |
| Feedback | 是否真正解决问题 | 否 |
MES 发现 EQ-002 故障时，传统监控仅提示设备故障；本体智能体可继续追踪 T-002、T-003 及 O-102、O-103，核实交期、备用产能和维修时间。O-103 仅剩一天，应优先调查。关联不等于已确认影响。
## 二、规则引擎（Rule Engine）是什么？
规则较少时，Python `if / else` 足够。规则数量大且由多部门维护时，考虑将定义、管理、匹配与执行相对独立。复杂的新计算仍可能需要研发与部署。
![硬编码规则与规则引擎](assets/P1-04/03-hardrule.svg)
| 定义项 | 示例 |
|---|---|
| Rule ID / Name | R01 / 订单临期低进度预警 |
| Target Object | ProductionOrder |
| Condition | 剩余交期不超过 2 天，且进度不足 50% |
| Severity / Scope | Warning / 尚未完成且有效订单 |
| Output / Owner | 风险信号 / 生产计划部门 |
| Version / Enabled | V1.0 / True |
还需要生效时间、适用范围、数据依赖、异常处理和测试案例。阈值由业务专家结合历史数据及风险要求确认。
![规则引擎内部工作](assets/P1-04/04-ruleengine.svg)
## 三、如何实现可配置的业务规则？
```json
{"rule_id":"R01","name":"订单临期低进度预警","enabled":true,"target":"ProductionOrder","match":"all","conditions":[{"field":"remaining_days","operator":"lte","value":2},{"field":"progress","operator":"lt","value":50}],"severity":"warning","version":"1.0"}
```
| 操作符 | 含义 |
|---|---|
| eq / ne | 等于 / 不等于 |
| gt / gte | 大于 / 大于等于 |
| lt / lte | 小于 / 小于等于 |
| in | 属于集合 |
| all / any | AND / OR |
[打开离线交互实验](interactive/P1-04/rule.html)
| 方案 | 场景 |
|---|---|
| Python if/else | 少量固定规则 |
| SQL | 批量数据检测、跨表异常 |
| JSON + Python | 轻量级可配置规则 |
| DMN | 结构化决策表 |
| Drools | 复杂 Java 企业规则 |
| AviatorScript | JVM 表达式计算 |
第一版用 Python + JSON 即可；限制字段与操作符白名单，禁止直接 `eval()` 任意输入。
## 四、规则引擎、状态机和工作流有什么区别？
![规则引擎、状态机与工作流](assets/P1-04/05-rulevs.svg)
| 技术 | 核心问题 | 示例 |
|---|---|---|
| 规则引擎 | 是否满足条件 | 是否需要支付押金 |
| 状态机 | 当前允许如何变化 | 维修完成后能否签收 |
| 工作流 | 接下来做什么 | 审核、寄送、维修、支付 |
| Agent | 如何完成开放任务 | 分析原因、选择工具 |
售后维修智能体的 25 个状态、押金校验、107 节点 Dify 编排及自然语言理解，分别对应这些不同能力。
## 五、定时任务（Scheduled Job）：让系统按时间主动工作
每天 8 点发送风险报告不需要模型整晚运行。调度器按时间启动检测任务，规则命中后按需调用模型。
![定时触发机制](assets/P1-04/06-schedule.svg)
![Cron 五字段](assets/P1-04/07-cron.svg)
| Cron 表达式 | 执行频率 |
|---|---|
| `0 8 * * *` | 每日 08:00 |
| `0 * * * *` | 每小时整点 |
| `*/5 * * * *` | 每 5 分钟 |
| `0 9 * * 1-5` | 工作日中的周一至周五 09:00（不含节假日判断） |
| `0 0 1 * *` | 每月 1 日零点 |
不同框架有五字段、六字段等差异，需明确时区、补执行、重叠任务与多实例调度。
[打开离线交互实验](interactive/P1-04/poll.html)
| 检测场景 | 时效与方式 |
|---|---|
| 每日经营分析 | 每天定时 |
| 库存一致性 | 小时或天级定时 |
| 临期订单 | 分钟/小时级，定时与事件结合 |
| 设备故障 | 秒或分钟级，事件或流式检测 |
| 工业安全 | 独立工业控制和安全系统 |
工具：Linux Cron、APScheduler、Celery Beat（配合 Worker）、Airflow、XXL-JOB、DolphinScheduler。Demo 从 Cron 或 APScheduler 入手。
## 六、事件驱动架构（Event-Driven Architecture）
当业务状态发生变化，由变化本身触发后续处理。设备故障、订单取消、库存变化、维修完成、排班变化都可产生事件。
```json
{"event_id":"EVT-0001","event_type":"EquipmentFaultDetected","schema_version":"1.0","source":"MES","occurred_at":"2026-12-09T09:12:00+08:00","object_type":"Equipment","object_id":"EQ-002","object_version":17,"data":{"previous_status":"RUNNING","current_status":"FAULT"}}
```
Event 描述已发生事实；Command 表示要求服务执行操作；Action 是请求的业务操作，需要权限、规则与结果校验。收到故障事件不代表工单已创建。
![事件驱动架构](assets/P1-04/08-eda.svg)
生产者与消费者通过事件总线解耦。MES 不必知道多少个应用会订阅，新增消费者不一定修改 MES。
## 七、Webhook、CDC、消息队列到底有什么区别？
![轮询与 Webhook 对比](assets/P1-04/09-webhook.svg)
Webhook 通常由业务系统主动 HTTP 通知，需校验签名、来源，处理重试及重复投递。
![CDC 与业务语义](assets/P1-04/10-cdc.svg)
CDC 捕获数据库变更，不一定代表物理业务事实：状态 RUNNING 改成 FAULT 可能是历史修正。需要时间、来源、版本及语义核验。
![消息中间件](assets/P1-04/11-mq.svg)
RabbitMQ、RocketMQ、Kafka 等提供消息缓冲或事件流能力，但存储、顺序及重放机制不同。通过 Worker 消费、过滤、合并及限流，而不是每个事件启动 Agent。
| 技术 | 核心作用 |
|---|---|
| API | 主动请求业务能力 |
| Polling | 定期主动查询 |
| Webhook | HTTP 推送 |
| CDC | 捕获数据库变更 |
| Message Broker | 传递及缓冲消息 |
| Scheduler | 时间触发 |
## 八、为什么需要同时使用定时任务和事件驱动？
事件机制及时感知变化，定时巡检补漏并检测随时间变化的条件：订单交期越来越近，即使 ERP 无更新，也可能产生风险。第一版可从定时任务开始，按需求引入实时事件。
![混合触发架构](assets/P1-04/12-hybrid.svg)
## 九、事件去重、重试与幂等
| 层次 | 依据 | 解决问题 |
|---|---|---|
| Event Deduplication | event_id | 同一事件重复投递 |
| Alert Deduplication | 对象 + 规则 + 异常周期 | 同一未解决问题的重复告警 |
| Action Idempotency | 业务动作幂等键 | 同一请求重复产生业务效果 |
![三种不同的去重](assets/P1-04/13-dedup.svg)
[打开离线交互实验](interactive/P1-04/dedup.html)
At-most-once 可能丢失；At-least-once 可能重复；Exactly-once 依赖特定一致性边界，消息系统的保证不能自动扩展到外部业务动作。至少一次传递结合幂等消费者是常见方式。
![失败重试与死信队列](assets/P1-04/14-retry.svg)
Retry 需有限次数和退避；权限、结构错误应修复配置；超时的写请求先核实真实状态。DLQ 隔离处理失败事件，支持人工核查与恢复。
![Transactional Outbox](assets/P1-04/15-outbox.svg)
Transactional Outbox 将业务更新与待发送事件一起保存在同一数据库事务，再由后台发布器或 CDC 投递，降低双写不一致风险；消费者仍需幂等。
## 十、如何建设一个企业级异常事件中心？
Alert 是规则生成的告警，Incident 是持续调查与处理的业务问题，命名可按企业调整。示例 INC-20261209-001：设备故障引发交付风险，关联 EQ-002、O-102、O-103；09:12 首次发现，09:15 最近检测，规则 R02 V1.0，来源 MES/ERP，责任部门生产管理及设备运维，状态 OPEN，关联维修工单与生产调整建议。
![异常生命周期](assets/P1-04/16-incident.svg)
维修完成不代表交付风险消失，需核实生产计划、交期、产能和物料。告警疲劳可通过防抖、连续命中、滞回、去重、聚合、风险分级与升级处理缓解。
[打开离线交互实验](interactive/P1-04/temp.html)
## 十一、AI 如何主动发现尚未定义的业务问题？
![发现未知业务问题](assets/P1-04/17-unknown.svg)
规则检测发现已知问题；统计分析、机器学习发现偏离历史基线的模式；Agent 可以在授权范围内探索跨系统证据并提出候选假设。例：良率从 W1–W4 的约 97% 下降至 W7 的 89.6%，需核实设备维修、物料批次和排班差异，不能直接认定因果或归责员工。
![产品良率下降趋势](assets/P1-04/18-yield.svg)
![从问题探索到规则沉淀](assets/P1-04/19-learnrule.svg)
经过专家确认与历史回测的候选问题，沉淀为确定性规则持续运行。未经验证的假设不能自动成为业务事实。
## 十二、完整工程案例：主动式订单交付风险智能体
![制造业主动式本体智能体](assets/P1-04/20-architecture.svg)
先启动第三课 FastAPI，再在另一个终端安装依赖并执行定时检测程序。
```bash
python -m pip install "apscheduler>=3.10,<4" requests
python scheduler.py
```
```python
from apscheduler.schedulers.blocking import BlockingScheduler
import requests

def inspect_orders():
    try:
        response = requests.get("http://127.0.0.1:8000/risks/orders", timeout=10)
        response.raise_for_status()
        risks = response.json()
        if not risks:
            print("本次巡检未发现订单风险")
        for item in risks:
            print("发现订单风险：", item["order_id"], item["risks"])
    except requests.RequestException as exc:
        print("巡检请求失败：", exc)

scheduler = BlockingScheduler(timezone="Asia/Shanghai")
scheduler.add_job(inspect_orders, trigger="interval", seconds=30,
                  id="order_risk_inspection", max_instances=1,
                  coalesce=True, misfire_grace_time=60)
if __name__ == "__main__":
    print("订单风险巡检服务已启动")
    inspect_orders()
    scheduler.start()
```
示例仅实现单进程巡检和打印，未完成持久化、去重、通知和 Agent 调用，尚未实际联调。实施路线：规则巡检原型 → 异常事件中心 → Agent 分析 → 事件驱动 → 业务闭环及治理；已有平台时可调整顺序。
## 十三、如何控制主动式 Agent 的成本？
[打开离线交互实验](interactive/P1-04/cost.html)
默认 10,000 事件 × 5% 异常 × 70% 去重后保留 × 20% 复杂问题 = 70 次调用。理论减少 99.3%，必须同时验证检测召回率与误报率，不可为节省 Token 而漏报。
## 十四、可观测性（Observability）
![可观测性](assets/P1-04/21-observability.svg)
Logs 记录发生了什么，Metrics 记录运行得怎么样，Traces 追踪问题发生在哪。OpenTelemetry 提供相关标准与工具。关注事件接收、规则执行、模型调用和 Action 之间的关联标识。
| 模拟日度指标 | 数值 |
|---|---:|
| 接收事件 / 规则命中 / 去重异常 / Agent 调用 | 10,000 / 500 / 350 / 70 |
| 已关闭 / 处理中 / 待处理 | 280 / 49 / 21 |
| 检测任务成功率 / P95 延迟 | 99.8% / 2.4 秒 |
| 规则误报率 / 平均闭环耗时 / Token | 3.2% / 42 分钟 / 210,000 |
虚构看板数据，不代表实测成绩。
## 十五、FDE 面试重点问题与参考回答
**如何让 AI 主动发现各系统中的业务问题？** 先建模、统一数据；SQL/规则检测已知异常，定时与事件触发；异常中心去重、聚合、分级；简单问题固定处理，复杂问题 Agent 综合影响与证据；通过受控动作、审批和核验闭环。

**未知问题怎么办？** 结合统计异常、本体关系与非结构化资料生成候选假设，业务专家核实后沉淀规则，回测审核发布。

**为什么不全部采用事件驱动？** 时间型风险可能无数据变化，事件也可能丢失或重复；采用实时变化与周期巡检补漏结合。

**大量事件同时触发如何保证稳定？** 异步缓冲、并发限制、过滤去重分级、有限重试、幂等、死信及可观测性。
## 十六、结合售后维修智能体
已有代码节点硬校验、25 个维修单状态、Dify 路由、RAG 和 Badcase 评测。未来可探索审核/物流/支付事件、长期未处理维修单巡检、跨环节异常管理、结果验证与全链路监控；不代表现有项目已经实现这些扩展。
## 十七、随堂测试
[打开离线交互实验](interactive/P1-04/quiz4.html)
## 十八、本节核心知识总结
| 概念 | 一句话记忆 |
|---|---|
| Rule Engine | 独立定义管理执行规则 |
| Scheduler / Cron | 时间触发与执行计划 |
| Event / Command | 已发生事实 / 请求操作 |
| Event-Driven / Webhook / CDC | 业务变化触发 / HTTP 通知 / 数据变更捕获 |
| Broker / Producer / Consumer / Worker | 消息传递 / 生产 / 消费 / 后台执行 |
| Deduplication / Idempotency | 去重 / 防止重复业务效果 |
| Retry / DLQ / Outbox | 有限重试 / 隔离失败 / 降低双写不一致 |
| Debounce / Hysteresis | 防抖 / 滞回 |
| Incident / Observability | 业务异常生命周期 / 运行观测 |
![第四课核心知识](assets/P1-04/22-summary.svg)
主动性来自事件与调度，准确性来自数据与规则，智能性来自分析推理，可靠性来自工程治理。
## 十九、课程学习进度
P1-04 已归档，下一课：图数据库与图查询。


---

# P1-05｜图数据库与图查询

> 如何让 Agent 理解企业中复杂的业务关系


从 EQ-002 故障出发，沿设备、任务、订单、客户追踪关系。重点学习属性图、节点、边、路径、多跳查询、Cypher、图技术选型及 Agent 工具封装。
![设备故障影响关系](assets/P1-05/01-intro.svg)
## 一、为什么已经有 SQL，还需要图数据库？
![关系型数据库与图数据库](assets/P1-05/02-compare.svg)
| 维度 | 关系型数据库 | 属性图数据库 |
|---|---|---|
| 基础模型 | Table | Node / Edge |
| 属性 | Column | Property |
| 关系 | 外键、关联表 | 显式关系 |
| 查询 | SQL JOIN、递归 CTE | 模式匹配、多跳遍历 |
| 优势 | 事务、统计、结构化处理 | 复杂关系、路径、网络分析 |
| 产品 | MySQL / PostgreSQL | Neo4j / NebulaGraph |
图数据库不是 SQL 的升级版，也不是本体的必要条件。PostgreSQL 递归 CTE 可处理层级追踪；是否采用图数据库取决于查询复杂度、频率与成本。
## 二、图数据库的五个基础概念
![属性图模型](assets/P1-05/03-property.svg)
Node/Vertex 表达实体；Edge/Relationship 表达关系；Property 是节点或关系属性；Label/Type 表达类别；Path 是连续节点及关系的序列。Neo4j 节点可有多个标签，关系有一个类型。
```cypher
(:Equipment {id: 'EQ-002'})-[:ASSIGNED_TO {priority: 1}]->(:Task {id: 'T-002'})
```
| 关系 | 含义 |
|---|---|
| ASSIGNED_TO | 设备分配给任务 |
| BELONGS_TO | 任务所属订单 |
| REQUIRES | 任务需要物料 |
| SUPPLIED_BY | 物料由供应商提供 |
| PLACED_BY | 订单由客户下达 |
| DEPENDS_ON | 任务依赖其他任务 |
同一业务模型保持关系方向语义一致；可沿正向或反向查询。四个节点、三条关系就是三跳。
## 三、图数据库与本体到底是什么关系？
![从存储技术到业务语义](assets/P1-05/04-ontology.svg)
| 概念 | 职责 |
|---|---|
| Graph Database | 图数据存储与查询 |
| Knowledge Graph | 组织实体、关系、事实 |
| Ontology | 定义业务含义与语义约束 |
| Operational Ontology | 结合业务语义、状态、规则、动作与治理 |
| Agent | 理解任务、调用能力 |
图中记录 EQ-002 分配给 T-002，不会自动定义分配是否允许、谁能解除、故障如何处理。本体不绑定存储方式。
## 四、什么是多跳查询（Multi-hop Query）？
[打开离线交互实验](interactive/P1-05/hops.html)
EQ-002 的 0 跳为设备自身，1 跳两个任务，2 跳两个订单，3 跳两个客户。潜在关联不代表已经确认受影响。
## 五、图查询是如何执行的？
BFS 按层访问，适合无权图最少跳数路径；DFS 沿分支深入再回溯，适合深层依赖结构。真实图可能存在环，需处理重复访问。
[打开离线交互实验](interactive/P1-05/traverse.html)
[打开离线交互实验](interactive/P1-05/branch.html)
路径爆炸：分支数 b、深度 d 的理想树末层为 b^d，实际图会受共享节点、环、剪枝及数据库优化影响。Agent 图查询需要限制关系类型、权限、深度、超时、资源和返回量。
## 六、Cypher：图数据库的查询语言
![Cypher 模式语法](assets/P1-05/05-cypher.svg)
| 关键词 | 作用 |
|---|---|
| MATCH / WHERE | 匹配模式 / 筛选 |
| RETURN / OPTIONAL MATCH | 返回 / 保留未匹配 |
| WITH / DISTINCT | 中间结果 / 去重 |
| ORDER BY / LIMIT | 排序 / 限量 |
| CREATE / MERGE / SET | 创建 / 匹配或创建 / 更新 |
```cypher
MATCH (e:Equipment) WHERE e.id = 'EQ-002' RETURN e;
MATCH (e:Equipment) WHERE e.status = 'FAULT' RETURN e.id, e.name;
MATCH (e:Equipment)-[:ASSIGNED_TO]->(t:Task)
WHERE e.id = 'EQ-002' RETURN t.id, t.progress;
MATCH (e:Equipment)-[:ASSIGNED_TO]->(t:Task)
      -[:BELONGS_TO]->(o:Order)-[:PLACED_BY]->(c:Customer)
WHERE e.id = 'EQ-002' RETURN DISTINCT o.id, c.name;
```
结果 O-102 客户 B，O-103 客户 C。相同 SQL 写法：
```sql
SELECT DISTINCT o.order_id, c.name
FROM equipment e
JOIN production_task t ON e.equipment_id=t.equipment_id
JOIN orders o ON t.order_id=o.order_id
JOIN customer c ON o.customer_id=c.customer_id
WHERE e.equipment_id='EQ-002';
```
Cypher 更接近关系图，但更短不等于更快，需结合索引、执行计划、数据规模测试。
```cypher
MATCH p = (t:Task {id:'T-003'})-[:DEPENDS_ON*1..5]->(upstream:Task)
RETURN DISTINCT upstream.id;
```
可变长度路径限制 1–5 跳，DISTINCT 对返回对象去重；新版本还支持 quantified path pattern。
## 七、供应链依赖追踪
![产品 BOM 与供应链关系](assets/P1-05/06-bom.svg)
供应商 → 物料 → 组件 → 产品 → 任务 → 订单的反向依赖可用于 Impact Analysis（影响分析）。
[打开离线交互实验](interactive/P1-05/supply.html)
实际影响仍需核实安全库存、替代物料、供应商及订单需求。
## 八、图查询、图算法与图推理有什么区别？
| 图算法 | 作用 |
|---|---|
| BFS / DFS | 遍历 |
| Shortest Path | 最短或最低成本路径 |
| Degree Centrality | 节点连接程度 |
| Betweenness Centrality | 路径中介程度 |
| Community Detection | 关系群落 |
| Link Prediction | 候选关系预测 |
![连接度 Degree](assets/P1-05/07-degree.svg)
连接任务较多的设备可能更关键，但须考虑替代性、产能、价值、交期、恢复时间。图推理依据已有事实及明确规则导出候选结论，例如故障设备关联未完成任务，订单存在候选故障风险。
![查询、规则推导与业务核验](assets/P1-05/08-reason.svg)
关联发现不等于规则推导，不等于因果证明。
## 九、Neo4j、NebulaGraph 和其他图数据库怎么选？
| 产品 | 技术方向 |
|---|---|
| Neo4j | 属性图、Cypher |
| NebulaGraph | 分布式属性图、nGQL |
| HugeGraph | 图存储、Gremlin |
| Apache AGE | PostgreSQL 图扩展 |
| Apache Jena | RDF、SPARQL 语义框架 |
优先学习 Neo4j/Cypher，再了解 NebulaGraph。后者的 Vertex、Tag、Edge、Edge Type 对应节点、标签、关系、关系类型；nGQL 支持 GO、MATCH、FIND PATH、GET SUBGRAPH。具体许可、版本、部署要求需核实。
```ngql
GO FROM "EQ-002" OVER assigned_to YIELD dst(edge) AS task_id;
```
国产化不意味着所有基础组件自研；企业业务模型、映射、规则、动作契约与治理是主要定制工作。
## 十、什么时候应该使用图数据库？
![图数据库技术选型决策](assets/P1-05/09-decision.svg)
| 需求 | 优先考虑 |
|---|---|
| 当前订单、月销售、库存阈值 | SQL / API / 规则 |
| 固定设备任务关联 | SQL JOIN |
| 多层工艺依赖 | 递归 SQL 或图数据库 |
| 供应链传播、网络分析 | 图数据库值得评估 |
| 组织权限继承 | 图查询或专门授权引擎 |
| 制度、手册问答 | RAG |
| 事实关系加文档解释 | 图查询 + RAG |
[打开离线交互实验](interactive/P1-05/select.html)
已有售后项目优先复用现有 API、状态与 SQL；只有多对象关系分析需求足够强时引入图查询。
## 十一、企业原有数据如何进入图数据库？
![关系数据与图数据协同](assets/P1-05/10-projection.svg)
Graph Projection：按需建立关系分析副本，原业务系统保留权威记录。通过统一 ID、节点及关系映射、全量初始化及增量同步构建图。
![表结构映射到节点关系](assets/P1-05/11-mapping.svg)
```cypher
CREATE CONSTRAINT equipment_id IF NOT EXISTS
FOR (e:Equipment) REQUIRE e.id IS UNIQUE;
MERGE (e:Equipment {id:'EQ-002'})
SET e.name='数控机床 B', e.status='FAULT';
MATCH (e:Equipment {id:'EQ-002'})
MERGE (t:Task {id:'T-002'}) SET t.progress=45
MERGE (e)-[:ASSIGNED_TO]->(t);
```
Task、Order、Customer 也需唯一性约束；MERGE 并不能独立保证并发唯一性。CSV 初始化、ETL、CDC、业务事件可用于同步；设备重新分配时需关闭旧关系，而非仅追加。保存 source_system、source_id、source_version、updated_at、valid_from、valid_to、active、synced_at，重要决策回查权威源。
## 十二、Python + FastAPI 如何连接图数据库？
![本体服务数据访问](assets/P1-05/12-repository.svg)
```bash
python -m pip install neo4j
```
```python
import os
from neo4j import GraphDatabase, RoutingControl
from fastapi import FastAPI

driver = GraphDatabase.driver(os.environ['NEO4J_URI'], auth=(
    os.environ['NEO4J_USER'], os.environ['NEO4J_PASSWORD']))

def get_equipment_impact(equipment_id: str):
    query = """MATCH (e:Equipment {id:$equipment_id})
    -[:ASSIGNED_TO]->(t:Task)-[:BELONGS_TO]->(o:Order)
    -[:PLACED_BY]->(c:Customer)
    RETURN DISTINCT t.id AS task_id, o.id AS order_id, c.name AS customer
    ORDER BY order_id LIMIT 100"""
    records, _, _ = driver.execute_query(query, equipment_id=equipment_id,
        database_='neo4j', routing_=RoutingControl.READ)
    return [record.data() for record in records]

app = FastAPI()
@app.get('/equipment/{equipment_id}/impact')
def get_impact(equipment_id: str):
    return {'equipment_id': equipment_id,
            'related_objects': get_equipment_impact(equipment_id)}
```
参数绑定，结构化返回结果；读取路由不是授权，需真实受限身份、存在性检查、异常处理、连接生命周期和超时。示例未进行 Neo4j 联调。
## 十三、Text-to-Cypher：能不能让 AI 自己编写图查询？
![Text-to-Cypher 三种方式](assets/P1-05/13-textcypher.svg)
A 固定业务查询工具（推荐起步）；B 受约束结构化生成；C 自由生成（高风险）。工具例：get_equipment、get_related_orders、trace_material_dependency、analyze_supplier_impact、get_task_dependencies、find_backup_equipment。必须限制只读身份、查询结构、租户范围、跳数、资源、超时和结果数量；Prompt 不能替代服务端控制。
## 十四、GraphRAG、普通 RAG 和本体智能体的关系
![RAG、GraphRAG 与本体服务](assets/P1-05/14-rag.svg)
普通 RAG 检索文档，GraphRAG 利用图结构辅助关联检索，运营型本体服务提供真实对象、状态、关系、规则与动作。设备故障问题可同时调用业务 API、图查询、维修手册 RAG、规则服务与 Action。不同 GraphRAG 实现各异，RDF/OWL 等严格语义技术留至第八课。
## 十五、完整工程案例：设备故障后的跨系统影响分析
![设备故障后的完整调用链](assets/P1-05/15-impact.svg)
[打开离线交互实验](interactive/P1-05/impact.html)
图查询回答哪些对象可能受影响；业务计算回答影响有多大；Agent 综合证据并推动解决。实验使用简化串行估算，不能代替排产。
## 十六、结合售后维修智能体
![医疗设备售后业务关系模型](assets/P1-05/16-medical.svg)
可探索产品型号、患者产品、维修记录、维修单、备品、物流及服务机构的关系，结合结构化统计和 RAG 检索手册；必须隐私隔离、最小权限、脱敏及专业审核。这是未来构想，非已实现架构。
## 十七、FDE 面试题与参考回答
**本体必须使用图数据库吗？** 不必，先复用关系库、数据中台及 API；多跳与依赖分析成为核心需求后再验证图数据库。

**SQL 与图数据库区别？** 表、字段和关联查询与显式节点关系网络两种表达，各有适用场景，可通过图投影协同。

**如何主动发现业务问题？** 业务事件触发关系追踪，结合产能、进度、交期规则分析，Agent 综合证据，受控动作闭环。

**如何防止错误关系查询？** 预定义业务工具、参数与访问限制、数据血缘、更新时间、动态查询校验及资源限制；区分关联与因果。
## 十八、随堂测试
[打开离线交互实验](interactive/P1-05/quiz5.html)
## 十九、本节核心知识总结
| 概念 | 一句话记忆 |
|---|---|
| Graph Database / Property Graph | 图存储查询 / 节点关系可具属性 |
| Node / Edge / Label / Property | 实体 / 关系 / 类别 / 属性 |
| Path / Hop / Traversal | 路径 / 关系跳数 / 遍历 |
| BFS / DFS | 广度 / 深度优先 |
| Cypher / nGQL | 图查询语言 |
| Impact Analysis / Graph Algorithm | 影响范围 / 图结构计算 |
| Graph Reasoning / Projection | 图事实规则推导 / 图数据映射 |
| Text-to-Cypher / GraphRAG | 自然语言图查询 / 图增强检索 |
![第五课核心能力](assets/P1-05/17-summary.svg)
官方资料：[Neo4j Cypher](https://neo4j.com/docs/cypher-manual/current/)、[Python Driver](https://neo4j.com/docs/python-manual/current/)、[NebulaGraph](https://docs.nebula-graph.io/)。
## 二十、课程总体进度
P1-05 已归档。下一课 OpenSPG 与 KAG。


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


---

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


---

# P2-08｜OWL、RDF、SPARQL 与 SHACL

> 理解形式化本体与语义网技术

本体并非随大模型、Agent 或 Palantir 才出现，在知识表示、人工智能及语义网领域已有长期发展。本课回到本体的技术根源：传统语义本体和运营型本体的区别；RDF、RDFS、OWL、SPARQL、SHACL 的职责；形式化语义和图数据库的区别；类别、属性、关系、约束及逻辑推导；企业是否需要完整语义网技术栈。

![Ontology Engineering · 完整学习路径](assets/P2-08/01-roadmap.svg)

仍然采用 EQ-002 设备故障、T-002 生产任务和 O-102 订单案例，不为了新技术重新定义业务世界。

## 一、本体到底是什么？重新理解 Ontology

在传统人工智能与知识工程领域，Ontology 主要用于对特定领域的概念、关系和语义约束进行明确、形式化的描述。

![现实世界、概念化与形式化](assets/P2-08/02-concept.svg)

现实中有一台数控机床，抽象为设备对象，定义数控机床为生产设备的子类，生产设备为设备的子类。EQ-002 是数控机床，则可推导它是生产设备，也是设备对象。不需要大模型猜测。

| 概念 | 英文 | 制造业示例 |
|---|---|---|
| 类 | Class | Equipment、Order |
| 个体 | Individual | EQ-002、O-102 |
| 对象属性 | Object Property | 设备关联生产任务 |
| 数据属性 | Datatype Property | 温度、进度、设备编号 |
| 公理 | Axiom | 数控机床是设备的子类 |

与第一课 Object Type、Object、Property、Link 相通，但形式化本体强调机器可解释语义与逻辑含义。

### 从形式化本体到运营型本体

![运营型本体与共享语义](assets/P2-08/03-operational.svg)

传统本体帮助机器理解知识及逻辑关系。Palantir Foundry 的 Ontology 进一步将对象与企业数据、业务动作、函数及应用连接，服务实际运营。两者具有共同建模思想，但不是同一技术规范，不存在必须先完成前者才能建设后者的关系。

## 二、语义网技术栈：RDF、RDFS、OWL、SPARQL、SHACL

![Semantic Web Technology Stack](assets/P2-08/04-stack.svg)

本课以成熟的 RDF 1.1、OWL 2、SPARQL 1.1 及 SHACL 为学习基础。

| 技术 | 英文全称 | 主要职责 |
|---|---|---|
| RDF | Resource Description Framework | 表达知识事实 |
| RDFS | RDF Schema | 基础类别及属性语义 |
| OWL | Web Ontology Language | 丰富形式化语义 |
| SPARQL | SPARQL Protocol and RDF Query Language | 查询 RDF 图 |
| SHACL | Shapes Constraint Language | 验证 RDF 数据 |
| Turtle | Terse RDF Triple Language | RDF 文本书写语法 |

大多来自 W3C 语义网标准体系。**RDF 负责表达，RDFS 和 OWL 负责定义语义，SPARQL 负责查询，Reasoner 负责推理，SHACL 负责验证。** 职责互补，不是产品竞争关系。

## 三、RDF：如何用三元组表达整个业务世界？

Triple 包括 Subject（哪个资源）、Predicate（什么属性或关系）、Object（关联资源或属性值）。

![RDF Triple · 三元组结构](assets/P2-08/05-triple.svg)

| Subject | Predicate | Object |
|---|---|---|
| EQ-002 | assignedTo | T-002 |
| T-002 | belongsTo | O-102 |
| EQ-002 | status | FAULT |

RDF 使用 IRI、空白节点及字面量，谓语必须为 IRI，主语不能为字面量。

### IRI 与 Namespace

IRI（Internationalized Resource Identifier）是国际化资源标识符。教学命名空间 `https://example.com/ontology/`，并非实际提供数据的企业服务。通过 `@prefix ex: <https://example.com/ontology/> .`，`ex:EQ-002` 代表完整 IRI。与主数据 ID 映射相近，但统一 IRI 规范不会自动完成身份消歧。

### Turtle：如何编写 RDF 文件？

```turtle
@prefix ex: <https://example.com/ontology/> .

ex:EQ-002 a ex:Equipment ;
    ex:name "数控机床 B" ;
    ex:status "FAULT" ;
    ex:assignedTo ex:T-002 .

ex:T-002 a ex:Task ;
    ex:progress 45 ;
    ex:belongsTo ex:O-102 .

ex:O-102 a ex:Order ;
    ex:remainingDays 2 .
```

| 符号 | 含义 |
|---|---|
| `a` | rdf:type 的简写，声明类型 |
| `;` | 同一主语的其他属性 |
| `,` | 同一主语及谓语的多个宾语 |
| `.` | 结束语句 |
| `"FAULT"` | 字符串字面量 |
| `45` | 整数字面量 |

RDF 是抽象数据模型，Turtle、JSON-LD、RDF/XML 是表达格式。

### 交互实验 01：RDF 三元组构建器

[打开离线交互实验](interactive/P2-08/rdf8.html)

切换设备关系和设备状态，观察资源与字面量的区别。生成独立教学三元组，不写入实际知识库，不代表业务事实已核验。

## 四、RDFS：如何让机器理解对象之间的类别关系？

RDFS 提供类别、属性、继承关系及属性语义的基础词汇。

### Class 与 subClassOf

![Class Hierarchy · 类别继承体系](assets/P2-08/06-hierarchy.svg)

```turtle
@prefix ex: <https://example.com/ontology/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

ex:Equipment a rdfs:Class .
ex:ProductionEquipment rdfs:subClassOf ex:Equipment .
ex:CNCMachine rdfs:subClassOf ex:ProductionEquipment .
ex:EQ-002 a ex:CNCMachine .
```

可推导 `ex:EQ-002 a ex:ProductionEquipment .` 和 `ex:EQ-002 a ex:Equipment .`，即使原始数据没有明确写出。

### domain 与 range

```turtle
ex:assignedTo
    rdfs:domain ex:Equipment ;
    rdfs:range ex:Task .
ex:EQ-002 ex:assignedTo ex:T-002 .
```

可推导 EQ-002 属于 Equipment、T-002 属于 Task。**domain 和 range 主要表达语义蕴涵，并不是数据库字段校验。** 如果错误录入 `ex:Supplier001 ex:assignedTo ex:T-002 .`，RDFS 可能将 Supplier001 推导为 Equipment，而不是直接拒绝。验证关系是否合法需 SHACL 或业务代码。

## 五、OWL：如何建立具有逻辑语义的本体？

OWL 提供更丰富知识表达，如类等价、不相交、属性特征及复杂类定义。

| 语义能力 | 常用词汇 | 制造业示例 |
|---|---|---|
| 类定义 | owl:Class | Equipment |
| 等价类 | owl:equivalentClass | 严格等价设备类别 |
| 不相交类 | owl:disjointWith | 定义上互斥类别 |
| 个体等同 | owl:sameAs | 两个 ID 指向同一实体 |
| 逆关系 | owl:inverseOf | contains 与 isContainedIn |
| 传递关系 | owl:TransitiveProperty | 间接包含关系 |
| 属性链 | owl:propertyChainAxiom | 设备经任务关联订单 |

### inverseOf：逆关系

```turtle
ex:contains a owl:ObjectProperty ;
    owl:inverseOf ex:isContainedIn .
ex:WorkshopA ex:contains ex:EQ-002 .
```

可推导 `ex:EQ-002 ex:isContainedIn ex:WorkshopA .`，不必人工维护两条语义互逆关系。

### TransitiveProperty：传递关系

![Transitive Relationship · 关系传递](assets/P2-08/07-transitive.svg)

```turtle
ex:contains a owl:TransitiveProperty .
ex:FactoryA ex:contains ex:WorkshopA .
ex:WorkshopA ex:contains ex:EQ-002 .
```

可推导 `ex:FactoryA ex:contains ex:EQ-002 .`。必须确认 contains 不是仅表示直接包含；直接隶属、直接管理等关系不能随意声明为传递关系。

### Property Chain：属性链推理

![Property Chain Axiom](assets/P2-08/08-property-chain.svg)

```turtle
ex:assignedTo a owl:ObjectProperty .
ex:belongsTo a owl:ObjectProperty .
ex:relatedToOrder a owl:ObjectProperty ;
    owl:propertyChainAxiom (
        ex:assignedTo
        ex:belongsTo
    ) .
```

推理器可通过设备—任务—订单推导设备关联订单。与多跳查询、SPG 派生关系在业务目标上相似，但这里采用标准逻辑语义的 OWL 公理。

### 交互实验 02：OWL 语义推理实验室

[打开离线交互实验](interactive/P2-08/owl8.html)

关闭属性链公理或任意必要事实，观察派生关系；切换子类公理观察类型推导。布尔逻辑教学模拟，不是完整 OWL 推理器。符号推理能说明结论依赖哪些事实和公理，但不保证原始事实真实可靠。

## 六、Reasoner：推理器是如何工作的？

OWL 文件定义知识和逻辑，Reasoner 实施推理。

![Ontology Reasoning Pipeline](assets/P2-08/09-reasoner.svg)

TBox（Terminological Box）描述类别及逻辑定义；ABox（Assertional Box）描述具体实例及事实。有些描述逻辑体系还区分 RBox（关系公理）。

| TBox | ABox |
|---|---|
| 数控机床是设备的子类 | EQ-002 是数控机床 |
| assignedTo 是对象关系 | EQ-002 分配给 T-002 |
| contains 具有传递性 | 工厂 A 包含车间 A |

### 推理器常见的四种工作

| 工作 | 含义 |
|---|---|
| Consistency Checking | 检查逻辑矛盾 |
| Classification | 推导类别层级 |
| Instance Checking | 判断实例是否属于特定类别 |
| Entailment | 判断结论是否由知识蕴涵 |

若声明 `ex:Equipment owl:disjointWith ex:Supplier .`，又声明一个对象同时属于两类，就可能检测到逻辑不一致。前提是业务确实定义这两个类别互斥。

### OWL 2 EL、QL、RL

| Profile | 设计侧重点 | 场景 |
|---|---|---|
| OWL 2 EL | 大规模概念分类及高效推理 | 医学、工业分类 |
| OWL 2 QL | 通过查询改写访问大量实例 | 关系数据库语义查询 |
| OWL 2 RL | 规则技术实施可扩展推理 | 企业知识图谱、规则推导 |

不是成熟度等级，而是为不同表达能力及计算成本设计的子集。本课优先理解 RL 规则思想，无需深入全部 OWL DL 理论。

## 七、开放世界假设：为什么本体不能直接替代业务规则系统？

### Closed World Assumption 与 Open World Assumption

知识库没记录 EQ-002 故障，能否认为它没故障？CWA（封闭世界假设）在指定数据范围完整时，可将未记录事实按不成立处理；OWL 采用 OWA（开放世界假设），未记录事实可能只是未知。

![开放世界与封闭世界](assets/P2-08/10-open-world.svg)

SQL 也有 NULL、缺失记录、不完整数据，不能说 SQL 永远采用封闭世界或 OWL 永远更准确。关键是如何定义完整性和未知处理。

### Unique Name Assumption：唯一名称假设

```turtle
ex:EQ-002 a ex:Equipment .
ex:MachineB a ex:Equipment .
```

OWL 不会自动断定两个名字一定指同一实体或不同实体。主数据核验确认同一对象后，可以用 `ex:EQ-002 owl:sameAs ex:MachineB .`，明确不同则可用 `owl:differentFrom`。sameAs 是严格身份等同，不是普通相似关系；错误使用会污染属性及关系。这是第六课实体消歧的重要理论依据。

### 交互实验 03：未知事实与企业业务判断

[打开离线交互实验](interactive/P2-08/world8.html)

在无记录时切换 OWA/CWA，知识层解释可能不同，但关键业务动作安全约束不降低。知识推理允许未知，业务执行必须有明确的未知处理策略，不能把未知当成正常。

## 八、SHACL：如何检查业务知识是否符合约束？

设备必须有编号、任务必须关联订单、进度为 0–100。SHACL 是 W3C RDF 图约束语言，通过 Shapes Graph 描述要求，验证 Data Graph，输出结构化报告。

![SHACL Validation Pipeline](assets/P2-08/11-shacl.svg)

### 生产任务 SHACL 约束

```turtle
@prefix ex: <https://example.com/ontology/> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:TaskShape a sh:NodeShape ;
    sh:targetClass ex:Task ;
    sh:property [
        sh:path ex:progress ;
        sh:minCount 1 ;
        sh:maxCount 1 ;
        sh:datatype xsd:integer ;
        sh:minInclusive 0 ;
        sh:maxInclusive 100
    ] ;
    sh:property [
        sh:path ex:belongsTo ;
        sh:minCount 1 ;
        sh:maxCount 1 ;
        sh:class ex:Order
    ] .
```

必须有且只有一个整数进度（0–100），必须关联一个 Order 类型资源。任务与订单基数仅为教学假设，真实制造业可能合单生产、一项任务服务多个订单。

| 关键词 | 作用 |
|---|---|
| sh:targetClass | 目标类别 |
| sh:path | 验证路径 |
| sh:minCount / sh:maxCount | 最少 / 最多值数量 |
| sh:datatype | 数据类型 |
| sh:class | 资源类别 |
| sh:minInclusive / sh:maxInclusive | 含边界的数值范围 |
| sh:pattern | 正则表达式约束 |
| sh:in | 允许取值集合 |
| sh:closed | 限制额外属性 |

### 交互实验 04：SHACL 数据质量验证工作台

[打开离线交互实验](interactive/P2-08/shacl8.html)

把进度拖到 110%，取消订单关联，观察多个违规报告。也可测试错误类型、多个订单或关联设备。简化前端验证器，实际引擎报告数量可能不同；正式背景数据已定义订单及设备类型。数据质量治理应先建立语义与约束，再自动检查，不仅靠模型观察异常。

## 九、OWL 与 SHACL 到底有什么区别？

若规定设备必须至少关联一个维修责任人，OWL 可表达基数或存在性公理，但缺少具体责任人记录不一定是逻辑矛盾；可能只是未知。SHACL 可直接验证当前数据图中是否存在所需关联。

![语义一致性与数据完整性](assets/P2-08/12-owl-vs-shacl.svg)

| 对比维度 | OWL | SHACL |
|---|---|---|
| 核心目的 | 知识语义及逻辑蕴涵 | 验证指定数据图 |
| 缺少属性 | 不一定构成矛盾 | minCount 检查 |
| 类别继承 | 核心语义能力 | 可利用类别信息验证 |
| 逻辑推导 | 推理器实施 | 基础职责是验证，也有规则扩展 |
| 数据质量报告 | 非主要目标 | 结构化验证结果 |
| 业务提交校验 | 需其他机制 | 可作为验证环节 |

通过 SHACL 不代表业务操作授权或数据真实。状态值符合 FAULT、RUNNING、IDLE 集合，不代表现实设备处于该状态，仍需可信采集与业务核验。

## 十、SPARQL：如何查询 RDF 知识图谱？

面向 RDF 数据模型的查询语言，支持筛选、模式匹配、多跳路径、聚合。

```sparql
PREFIX ex: <https://example.com/ontology/>
SELECT ?equipment ?status
WHERE {
    ?equipment a ex:Equipment .
    ?equipment ex:status ?status .
}
```

| 语法 | 含义 |
|---|---|
| PREFIX | 命名空间前缀 |
| SELECT | 返回变量 |
| WHERE | 匹配知识模式 |
| ?equipment | 查询变量 |
| a | rdf:type 简写 |
| FILTER | 筛选条件 |
| OPTIONAL | 可选模式 |
| DISTINCT | 去重 |
| LIMIT | 结果数量限制 |

还支持 ASK、CONSTRUCT、DESCRIBE；SPARQL Update 修改 RDF 数据。

### SQL、Cypher、SPARQL 查询同一个业务问题

![设备到订单的两跳查询](assets/P2-08/13-query.svg)

```sql
SELECT DISTINCT o.order_id
FROM equipment e
JOIN production_task t ON e.equipment_id = t.equipment_id
JOIN orders o ON t.order_id = o.order_id
WHERE e.equipment_id = 'EQ-002';
```

```cypher
MATCH (e:Equipment {id: 'EQ-002'})
      -[:ASSIGNED_TO]->(:Task)
      -[:BELONGS_TO]->(o:Order)
RETURN DISTINCT o.id
```

```sparql
PREFIX ex: <https://example.com/ontology/>
SELECT DISTINCT ?order WHERE {
    ex:EQ-002 ex:assignedTo ?task .
    ?task ex:belongsTo ?order .
}
```

三种方式完成同一业务任务；并非 SPARQL 更智能，而是数据模型及表达方式不同。

### Property Path：属性路径查询

```sparql
PREFIX ex: <https://example.com/ontology/>
SELECT DISTINCT ?order WHERE {
    ex:EQ-002 ex:assignedTo/ex:belongsTo ?order .
}
```

| 表达式 | 含义 |
|---|---|
| ex:a/ex:b | 依次经过 a 和 b |
| ex:a 或 ex:b（竖线分隔） | 匹配 a 或 b |
| ^ex:a | 反向遍历 |
| ex:a+ | 一次或多次 |
| ex:a* | 零次或多次 |
| ex:a? | 零次或一次 |

SPARQL 查询与 OWL 推理不是一回事：直接查询 `ex:EQ-002 ex:relatedToOrder ?order`，若没有显式关系且未配置推理，普通查询可能为空；查询属性路径则可沿已有关系查找。

### 交互实验 05：SPARQL 查询与推理模式

[打开离线交互实验](interactive/P2-08/sparql8.html)

切换直接查询派生属性并关闭推理，观察即使有完整两跳关系也可能无结果。调整剩余交期，复制生成语句。预设查询模拟，不含真实 SPARQL 执行引擎；进度是辅助字段，不在 SELECT 中。

## 十一、RDF 图数据库与 Neo4j 属性图数据库的区别

![Property Graph · 属性图模型](assets/P2-08/14-property-graph.svg)

![RDF Graph · 三元组图模型](assets/P2-08/15-rdf-graph.svg)

| 维度 | 属性图 | RDF 图 |
|---|---|---|
| 基础结构 | 节点、边及属性 | 主语、谓语、宾语 |
| 对象标识 | 业务或数据库 ID | IRI 等 RDF 标识 |
| 关系属性 | 直接附加边 | RDF 1.1 通常额外建模 |
| 查询语言 | Cypher、nGQL、Gremlin | SPARQL |
| 语义定义 | 业务 Schema、代码或外部语义层 | RDFS、OWL 等标准词汇 |
| 形式化推理 | 选择相应实现 | 标准语义及推理体系 |
| 数据验证 | 数据库约束、业务规则 | SHACL 等 |
| 典型侧重点 | 关系遍历、图应用 | 知识交换、互操作、推理 |

关系具有优先级、时间、有效期等，可建模为独立资源：

```turtle
ex:Assignment001 a ex:EquipmentAssignment ;
    ex:equipment ex:EQ-002 ;
    ex:task ex:T-002 ;
    ex:priority 1 ;
    ex:active true .
```

当关系具有独立业务生命周期与属性，考虑提升为独立业务对象。RDF 与属性图无需彻底互相替代。

## 十二、如何把企业 SQL 数据映射到 RDF 与 OWL？

![Semantic Data Integration](assets/P2-08/16-mapping.svg)

### R2RML：关系型数据库到 RDF 的映射

W3C 映射语言，可描述 SQL 记录如何转换为指定词汇下的 RDF 知识。

| 原始数据 | 映射目标 |
|---|---|
| equipment.equipment_id | 设备实例 IRI |
| equipment.status | ex:status |
| production_task.task_id | 任务实例 IRI |
| production_task.equipment_id | 设备与任务关联 |
| production_task.order_id | ex:belongsTo |

物化图定期或增量转换数据并存储；虚拟图保留关系数据库，按需查询映射。能力及成本依赖具体实现。

### OBDA：Ontology-Based Data Access

应用通过统一语义模型查询，底层通过映射访问实际数据源。例如查询全部生产设备，语义层按类别定义和映射获得关系数据库中的设备。主要解决语义化读取与查询，不自动解决跨系统写入、事务、审批和状态变更。

### 推导知识如何保持最新？

若 T-002 改分配给 EQ-005，原来的 EQ-002 relatedToOrder O-102 可能失效。物化推理要维护基础事实变化、多个推导依据、原始事实与派生事实区分，以及模型版本和时效。OWL 经典逻辑推理具有单调性，增加公理不撤销原有蕴涵，但实际企业会修改删除事实，因此需知识更新与派生结果维护。

## 十三、工程实战：用 Python 实现 RDF、OWL 推理、SPARQL 查询和 SHACL 验证

| Python 库 | 职责 |
|---|---|
| RDFLib | 创建、读取、存储及查询 RDF |
| OWL-RL | 规则式 OWL 2 RL 等语义推导 |
| pySHACL | RDF 数据约束验证 |

无需大模型、向量库或 API Key。

![Semantic Ontology Lab](assets/P2-08/17-practice.svg)

先验证原始数据，再在副本中生成派生知识；其他项目可在推理后再次验证。

```bash
python -m pip install rdflib owlrl pyshacl
```

独立虚拟环境，测试后固定依赖版本。以下将三个 Turtle 文档以内嵌字符串形式保存，正式工程可拆为独立 .ttl 文件。

```python
from rdflib import Graph, Namespace
from owlrl import DeductiveClosure, OWLRL_Semantics
from pyshacl import validate

# 1. 定义命名空间
EX = Namespace("https://example.com/ontology/")
PREFIXES = """
@prefix ex: <https://example.com/ontology/> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
"""
# 2. 领域本体
ONTOLOGY = PREFIXES + """
ex:Equipment a owl:Class .
ex:CNCMachine a owl:Class ;
    rdfs:subClassOf ex:Equipment .
ex:Task a owl:Class .
ex:Order a owl:Class .
ex:assignedTo a owl:ObjectProperty .
ex:belongsTo a owl:ObjectProperty .
ex:relatedToOrder a owl:ObjectProperty ;
    owl:propertyChainAxiom (ex:assignedTo ex:belongsTo) .
"""
# 3. 原始业务数据
DATA = PREFIXES + """
ex:EQ-002 a ex:CNCMachine ;
    ex:status "FAULT" ;
    ex:assignedTo ex:T-002, ex:T-003 .
ex:T-002 a ex:Task ;
    ex:progress 45 ;
    ex:belongsTo ex:O-102 .
ex:T-003 a ex:Task ;
    ex:progress 30 ;
    ex:belongsTo ex:O-103 .
ex:O-102 a ex:Order ;
    ex:remainingDays 2 .
ex:O-103 a ex:Order ;
    ex:remainingDays 1 .
"""
# 4. SHACL 约束
SHAPES = PREFIXES + """
ex:TaskShape a sh:NodeShape ;
    sh:targetClass ex:Task ;
    sh:property [
        sh:path ex:progress ;
        sh:minCount 1 ;
        sh:maxCount 1 ;
        sh:datatype xsd:integer ;
        sh:minInclusive 0 ;
        sh:maxInclusive 100
    ] ;
    sh:property [
        sh:path ex:belongsTo ;
        sh:minCount 1 ;
        sh:maxCount 1 ;
        sh:class ex:Order
    ] .
"""
# 5. 创建 RDF 图
source = Graph()
source.parse(data=ONTOLOGY, format="turtle")
source.parse(data=DATA, format="turtle")
shapes = Graph()
shapes.parse(data=SHAPES, format="turtle")
# 6. 验证原始数据
conforms, report_graph, report_text = validate(source, shacl_graph=shapes, inference="none")
print("数据是否符合约束：", conforms)
if not conforms:
    print(report_text)
    raise SystemExit("数据校验失败")
# 7. 推理前
print("\n推理前的设备关联订单：")
print(list(source.objects(EX["EQ-002"], EX.relatedToOrder)))
# 8. 保留原始图，在副本中推导
inferred = Graph()
for triple in source:
    inferred.add(triple)
DeductiveClosure(OWLRL_Semantics).expand(inferred)
# 9. SPARQL 查询
QUERY = """
PREFIX ex: <https://example.com/ontology/>
SELECT DISTINCT ?order ?days
WHERE {
    ?equipment ex:relatedToOrder ?order .
    ?order ex:remainingDays ?days .
}
ORDER BY ?days
"""
print("\n推理后的设备关联订单：")
results = inferred.query(QUERY, initBindings={"equipment": EX["EQ-002"]})
for row in results:
    order_id = str(row.order).split("/")[-1]
    print(order_id, "剩余交期：", row.days)
# 10. 导出知识图
inferred.bind("ex", EX)
inferred.serialize(destination="inferred.ttl", format="turtle")
print("\n已生成 inferred.ttl")
```

预期：数据符合约束 True；推理前关联订单 `[]`；推理后 O-103（1 天）、O-102（2 天）；输出 inferred.ttl。

| 操作 | 预期结果 |
|---|---|
| 进度 45 改为 110 | SHACL 验证失败 |
| 删除 T-003 的 belongsTo | 验证失败 |
| 删除 relatedToOrder 属性链公理 | 不推导示例设备订单关系 |
| 恢复原始数据与公理 | 获得两个关联订单 |

expand() 扩展派生事实，validate() 返回验证结果，RDFLib 提供 SPARQL 查询。仅演示特定 OWL 2 RL 推导，并非完整 OWL DL 推理及一致性诊断。生产需考虑性能、版本、派生事实维护、权限及数据规模。实际运行情况见验证记录。

## 十四、形式化本体有哪些常见工程工具？

| 工具 | 技术定位 | 学习建议 |
|---|---|---|
| Protégé | 可视化 OWL 编辑器 | 优先了解 |
| WebProtégé | 在线协作本体编辑 | 了解即可 |
| RDFLib | Python RDF 操作 | 优先实践 |
| OWL-RL | 规则式推导 | 优先实践 |
| pySHACL | RDF 验证 | 优先实践 |
| Apache Jena | Java 语义网开发框架 | 技术选型了解 |
| GraphDB | RDF 图数据库 | 专业平台选型了解 |
| HermiT | OWL 描述逻辑推理器 | 深入时了解 |

Protégé 是斯坦福大学开发的开源编辑工具。可创建制造业本体、导出 OWL，再通过 Python 查询与推理。概念界面：左侧 Class hierarchy 展示 owl:Thing → Equipment → CNCMachine、InspectionEquipment 以及 Task、Order、Material、Supplier；右侧选择 CNCMachine，展示 SubClass Of Equipment、Individuals EQ-001/EQ-002、Annotations rdfs:label 数控机床。此为教学示意，不是实际软件截图。

![Protégé 概念界面，非实际截图](assets/P2-08/24-protege-concept.svg)

当前 FDE 求职及企业 AI 应用方向无需深入所有编辑器和推理器，掌握核心语义与边界更重要。

## 十五、OWL、OpenSPG、Neo4j 与 Palantir 到底是什么关系？

![Enterprise Ontology Technology Landscape](assets/P2-08/18-technology-landscape.svg)

按主要职责分类，产品能力可重叠，不是强制层级。

| 技术 | 核心职责 |
|---|---|
| SQL | 关系型业务数据查询及操作 |
| Neo4j / NebulaGraph | 存储及查询复杂关系 |
| RDF | 标准知识事实表达 |
| OWL | 形式化语义及公理 |
| SPARQL | 查询 RDF 知识 |
| SHACL | RDF 数据约束验证 |
| OpenSPG | 领域知识建模、构建与推理 |
| KAG | 知识增强检索与复杂求解 |
| RAG | 检索相关知识辅助生成 |
| FastAPI | 封装共享服务接口 |
| Dify | AI 应用开发、编排及管理 |
| LangGraph | 复杂有状态任务编排 |
| Palantir Foundry | 集成数据、语义、分析及运营 |

这些不是 L1–L13 升级阶梯。企业可用 SQL、FastAPI、Dify 和业务对象模型建立轻量运营型本体；另一个企业可能需要完整语义技术但不需要复杂 Agent。

![形式化本体与运营型本体](assets/P2-08/19-formal-operational.svg)

两者共享知识建模思想，左右概念并非逐项等价。Foundry 将对象关系映射到真实企业数据并通过 Action、Function 支持业务操作；OWL 是形式化知识语言。使用 OWL 不等于实现 Foundry；没有 RDF/OWL 也不意味着不能建设运营型本体。应按业务能力及价值判断。

## 十六、企业什么时候需要引入完整的语义网技术栈？

不应立刻部署所有热门技术。

| 需求 | 优先考虑 |
|---|---|
| 实时订单及设备状态 | SQL / API |
| 库存与订单一致性 | SQL / Python 规则 |
| 共享业务对象及操作接口 | 轻量级本体服务 |
| 多层供应链依赖 | 图数据库 |
| 设备术语及故障分类 | 受控词汇表 / SKOS |
| 复杂类别及逻辑关系 | RDFS / OWL |
| 跨系统共享机器可解释知识 | RDF / 语义映射 |
| RDF 数据结构验证 | SHACL |
| 专业复杂问答 | RAG / GraphRAG / KAG |
| 长时间、多步骤任务 | Dify / LangGraph |
| 业务状态变更 | 受控 Action |

SKOS 是 W3C 知识组织标准，可表示词表及分类体系。简单术语治理未必需要 OWL。

### 交互实验 06：企业本体架构选型工作台

[打开离线交互实验](interactive/P2-08/arch8.html)

点击恢复最小架构：即使没有 RDF、OWL、SPARQL、SHACL、Neo4j、OpenSPG、LangGraph，也可建设具有统一对象、数据访问和受控操作能力的轻量业务本体。选型模拟仅供评估，不是正式采购结论。技术组件是实现手段，而不是建设目标。

## 十七、结合自己的售后维修智能体：如何借鉴形式化本体思想？

![Medical Device Service Ontology](assets/P2-08/20-medical.svg)

FAQ 中型号、版本、问题三个维度已经构成轻量领域语义结构。若多个型号共用故障概念、知识适用范围交叉、升级后规则变化，可进一步建立类别、版本及故障知识的结构关系。但 25 个维修状态不必全部改写为 OWL。动态流程、押金、备品及物流应采用状态机、数据库事务与受控 API。

| 现有业务能力 | 是否需要形式化本体 |
|---|---|
| 型号及版本匹配 | 可继续结构化字段 |
| 常见问题检索 | 现有 RAG 优先 |
| 产品故障分类 | 借鉴 SKOS / OWL |
| 知识适用条件和复杂分类 | 评估语义规则 |
| 维修流程及状态转换 | 状态机优先 |
| 支付及退押金 | 确定性业务服务 |
| 患者隐私及医疗安全 | 独立权限及专业审核 |

形式化语义是可选补充，不替代医疗及业务安全控制。本图为扩展构想，不代表已经实施。

## 十八、FDE 面试重点问题与参考回答

### 1. 企业级本体与传统 OWL 本体有什么区别？

本体是对业务领域对象、属性、关系及语义约束的统一描述。传统形式化本体利用 RDF、RDFS、OWL 进行知识表示及逻辑推理，强调一致性、可解释性及互操作性。运营型本体进一步连接真实业务数据、实时状态、规则、受控动作及治理，支撑运营与决策。是否采用 OWL 或图数据库不是唯一判断标准。

### 2. OWL 和 SHACL 有什么区别？

OWL 定义知识语义及公理，支持推导新知识。SHACL 验证指定 RDF 图是否符合约束，如缺失属性、类型、数量、范围。OWL 采用开放世界假设，缺少知识不一定矛盾；SHACL 能检查当前图必需属性。语义推理、数据质量验证、业务执行校验需分别建设。

### 3. 如何让 AI 主动发现企业数据中的问题？

先统一主数据标识、业务对象及语义映射。明确的数据质量问题用 SQL、数据库约束、Python 或 SHACL 确定性检测；状态冲突、临期及设备故障由事件及定时任务主动发现。复杂关系通过图查询追踪影响，需要专业知识及历史证据时再调用 Agent、RAG 或 KAG。纳入事件中心，完成责任分配、受控执行、结果验证及优化。

### 4. 企业不能采用 Palantir，如何自建本体平台？

从业务问题出发，而非复制完整技术架构。复用 ERP、MES、WMS，建立统一对象、映射、关系查询、状态规则及受控动作服务。复杂关系可评估图数据库；知识建模与推理可评估 OpenSPG、KAG、RDF/OWL；复杂任务用 Dify 或 LangGraph。先验证业务价值，再逐步平台化，沉淀治理及评测。

### 5. 企业本体最难的是什么？

不是选择图数据库或编写 Schema，而是建立符合企业业务的共享语义：设备编号是否指同一实体、订单完成状态是否同义、谁负责数据、谁能修改对象、规则变化如何保持一致。需要业务、数据、产品、研发共同解决。AI 可辅助发现关系、建模初稿及异常分析，但最终语义与权限需明确责任主体。

## 十九、随堂测试

[打开离线交互测验](interactive/P2-08/quiz8.html)

题库与解析见 [P2 随堂测试](docs/P2-随堂测试.md)。

<details>
<summary>查看原题与答案</summary>


### P2-08 测验题库（含答案）

1. RDF 最基础的知识表达结构是什么？

   A. 节点、工作流、模型；B. 主语、谓语、宾语；C. 表格、行、列；D. 向量、模型、Token

   答案：B。RDF 使用三元组表达资源、属性及关系事实。

2. Turtle 与 RDF 的关系是什么？

   A. Turtle 是 RDF 的一种具体序列化语法；B. Turtle 是图数据库；C. Turtle 是大语言模型；D. 两者没有关系

   答案：A。RDF 是数据模型，Turtle 是用于表达 RDF 图的文本格式。

3. 已知 CNCMachine 是 Equipment 的子类，EQ-002 属于 CNCMachine，可以推导什么？

   A. EQ-002 一定发生故障；B. EQ-002 已完成所有生产任务；C. EQ-002 也属于 Equipment；D. EQ-002 一定拥有备用设备

   答案：C。子类关系允许根据类别定义推导实例所属的上层类别。

4. RDFS 的 domain 和 range 是否等同于数据库字段校验？

   A. 是，会自动拒绝所有不符合类型的数据；B. 否，它们主要表达语义蕴涵；C. 是，可以自动完成业务审批；D. 只在调用 LLM 时有效

   答案：B。domain 和 range 可以推导资源类型，并不自动拒绝不符合业务预期的记录。

5. OWL 中的开放世界假设意味着什么？

   A. 所有知识都是真的；B. 没有记录的知识一定是假的；C. 不需要验证任何数据；D. 没有记录的知识可能只是未知

   答案：D。知识未被记录并不意味着该事实不成立。

6. 两个设备名称相似，可以直接使用 owl:sameAs 吗？

   A. 可以，名称相似就代表身份相同；B. 不能，必须核实是否为同一实体；C. 只要相似度超过80%就可以；D. 由大模型随机决定

   答案：B。owl:sameAs 表达严格的个体身份等同，不能用于普通相似关系。

7. SHACL 最适合解决以下哪个问题？

   A. 训练大语言模型；B. 检查生产任务是否缺少进度属性；C. 调度多个 Agent；D. 自动审批采购订单

   答案：B。SHACL 主要负责指定 RDF 数据图的约束验证。

8. SPARQL 主要用于查询什么数据？

   A. 仅能查询 Excel；B. 仅能查询 Neo4j 属性图；C. RDF 图数据；D. 只能查询向量索引

   答案：C。SPARQL 是面向 RDF 数据模型的查询语言及相关协议标准。

9. 原始图存在设备到任务、任务到订单的关系，但没有直接存储 relatedToOrder，查询它一定能获得结果吗？

   A. 不一定，需要相应的推理支持或已存储派生事实；B. 一定能，所有查询都会自动推理；C. 不能使用属性路径查询；D. 必须调用大语言模型

   答案：A。图路径匹配和逻辑蕴涵是不同的能力，需要明确采用哪种查询方式。

10. 为什么不能只依靠 OWL 和 SHACL 控制企业真实业务操作？

   A. 它们无法表达任何语义；B. 它们只能用于聊天；C. 业务动作还需要实时状态、权限、事务和执行治理；D. 它们只能处理文本文件

   答案：C。语义推理与数据约束不能自动替代实时业务服务及操作安全机制。

11. 企业建设运营型本体，是否必须使用 RDF、OWL 和图数据库？

   A. 必须全部使用；B. 不必，具体实现应根据业务需求决定；C. 只需要训练大模型；D. 只有使用 Palantir 才可以

   答案：B。运营型本体关注业务语义及操作能力，可以采用不同存储和实现技术。

12. 企业 AI 建设最合理的实施顺序是什么？

   A. 先采购所有热门技术；B. 先建设一个可以访问所有数据库的 Agent；C. 先训练一个更大的模型；D. 先明确业务问题，验证解决方案，再逐步沉淀共享能力

   答案：D。企业 AI 落地应该由业务价值驱动，而不是由技术栈的完整程度驱动。

</details>

## 二十、本节核心知识总结

| 概念 | 一句话记忆 |
|---|---|
| Ontology / Formal Ontology | 领域概念关系语义 / 具有形式化逻辑的模型 |
| Class / Individual | 类别 / 具体实例 |
| Object Property / Datatype Property | 资源关系 / 资源到数据值 |
| Axiom | 逻辑声明 |
| RDF / Triple | 三元组数据模型 / 主谓宾 |
| IRI / Namespace | 资源标识 / 词汇命名空间 |
| Turtle | RDF 文本格式 |
| RDFS / OWL | 基础语义词汇 / 丰富形式化本体语言 |
| Property Chain | 多段属性推导新关系 |
| Reasoner | 执行知识推理 |
| TBox / ABox | 术语知识 / 实例事实 |
| OWA / CWA | 未知不等于虚假 / 指定完整性假设 |
| SPARQL / Property Path | RDF 查询 / 属性路径 |
| SHACL | RDF 约束验证 |
| R2RML / OBDA | 关系数据 RDF 映射 / 本体化数据访问 |
| SKOS | 标准知识分类及词汇组织 |

![第八课最重要的一张图](assets/P2-08/21-summary.svg)

官方资料：[RDF 1.1 Primer](https://www.w3.org/TR/rdf11-primer/) · [RDF Schema](https://www.w3.org/TR/rdf-schema/) · [OWL 2 Primer](https://www.w3.org/TR/owl2-primer/) · [SPARQL 1.1](https://www.w3.org/TR/sparql11-query/) · [SHACL](https://www.w3.org/TR/shacl/) · [RDFLib](https://rdflib.readthedocs.io/) · [Protégé](https://protege.stanford.edu/) · [OWL-RL](https://owl-rl.readthedocs.io/) · [pySHACL](https://github.com/RDFLib/pySHACL) · [R2RML](https://www.w3.org/TR/r2rml/) · [SKOS](https://www.w3.org/TR/skos-reference/)

# 全课程知识体系回顾

![Enterprise AI & Ontology Engineering · 全课程知识地图](assets/P2-08/22-course-map.svg)

| 课 | 建立的工程能力 |
|---|---|
| 01 业务本体建模 | 表达企业业务世界 |
| 02 SQL 与跨系统数据映射 | 连接分散的企业数据 |
| 03 Python 与 FastAPI | 封装共享业务服务 |
| 04 规则引擎、事件驱动与定时任务 | 主动发现问题 |
| 05 图数据库与图查询 | 追踪复杂关系与影响 |
| 06 OpenSPG 与 KAG | 专业知识组织及复杂求解 |
| 07 LangGraph 与复杂 Agent 编排 | 可控、可恢复任务执行 |
| 08 OWL、RDF、SPARQL、SHACL | 形式化本体及工程边界 |

课程讲解 8/8；本次 P2 新增 11 个模拟实验和 24 道测试。归档版本 V0.8。全部实验为离线教学模拟，不调用真实后端或模型。

# 接下来：制造业本体智能体综合实战

![Manufacturing Ontology Agent · 综合项目](assets/P2-08/23-capstone.svg)

| 版本 | 内容 |
|---|---|
| V0.6 | P0 + P1 六课归档 |
| V0.8 | 八课交互教材 |
| V0.9 | 综合实战，待开展 |
| V1.0 | 全课程技术审校、视觉优化与正式发布，待开展 |

综合项目将包括需求、PRD、架构、数据模型、后端接口、智能体编排、前端工作台及测试验收。本课最终目标不是记住全部语法，而是当企业提出“用 AI 打通系统数据，主动发现业务问题”，能够判断如何做、哪里需要 AI、哪里不需要 AI。
