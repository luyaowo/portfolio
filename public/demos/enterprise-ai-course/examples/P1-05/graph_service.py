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
