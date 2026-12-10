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
