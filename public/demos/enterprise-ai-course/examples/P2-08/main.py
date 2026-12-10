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
