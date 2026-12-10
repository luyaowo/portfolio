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
