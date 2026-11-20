"""Conferir capacidade e recalcular o cenário documental; sem rede ou APIs."""
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
from collections import defaultdict
import json

ROOT = Path(__file__).resolve().parents[1]
D = Decimal

def money(value):
    return str(value.quantize(D("0.01"), rounding=ROUND_HALF_UP))

def calculate():
    data = json.loads((ROOT / "docs/09-GOVERNANCE/planning.json").read_text(encoding="utf-8"))
    rates = {role: D(str(info["rate"])) for role, info in data["roles"].items()}
    cap = data["capacity"]
    assert cap["people"] == len(rates) == 4 and cap["weeks"] == 4
    weekly = {week: {role: D(0) for role in rates} for week in range(1, 5)}
    tasks = defaultdict(lambda: {role: D(0) for role in rates})
    seen = set()
    for entry in data["allocations"]:
        week, task = entry["week"], entry["task"]
        assert (week, task) not in seen, "Parcela duplicada"
        seen.add((week, task))
        for role, hours in entry["hours"].items():
            hours = D(str(hours))
            assert hours >= 0
            weekly[week][role] += hours
            tasks[task][role] += hours
    for week, hours in weekly.items():
        assert all(h <= cap["hours_per_person_week"] for h in hours.values()), f"Capacidade excedida: {week}"
    role_hours = {r: sum(w[r] for w in weekly.values()) for r in rates}
    total_hours = sum(role_hours.values())
    assert total_hours <= cap["weeks"] * cap["people"] * cap["hours_per_person_week"]
    fx, reserve = D(data["fx_brl_per_usd"]), D(data["reserve_rate"])
    infra = data["infrastructure"]
    infra_usd = D(infra["droplet_monthly_usd"]) * (1 + D(infra["weekly_backup_fraction"]))
    infra_brl = infra_usd * D(str(infra["months"])) * fx
    assert sum(D(r["infrastructure_fraction"]) for r in data["releases"].values()) == 1
    model_totals = {m: {"calls": 0, "input": 0, "output": 0, "usd": D(0)} for m in data["models"]}
    releases = {}
    for name, release in data["releases"].items():
        tokens = {m: {"calls": 0, "input": 0, "output": 0} for m in data["models"]}
        def add(model, calls, shape):
            tokens[model]["calls"] += calls
            tokens[model]["input"] += calls * shape["input_tokens"]
            tokens[model]["output"] += calls * shape["output_tokens"]
        shapes = data["call_shapes"]
        for key in ["planning", "execution"]:
            shape = shapes[key]
            add(shape["model"], release["executions"] * shape["calls_per_execution"], shape)
        add(shapes["review"]["model"], release["reviews"], shapes["review"])
        add(shapes["retry"]["model"], release["retries"], shapes["retry"])
        for model in tokens:
            add(model, release["evaluation_calls_per_model"], shapes["evaluation"])
        api_usd = D(0)
        for model, amounts in tokens.items():
            price = data["models"][model]
            usd = (D(amounts["input"]) * D(price["input_per_million_usd"]) +
                   D(amounts["output"]) * D(price["output_per_million_usd"])) / D(1000000)
            api_usd += usd
            for key in ["calls", "input", "output"]:
                model_totals[model][key] += amounts[key]
            model_totals[model]["usd"] += usd
        hours = {r: sum(weekly[w][r] for w in release["weeks"]) for r in rates}
        labor = sum(hours[r] * rates[r] for r in rates)
        api = api_usd * fx
        infrastructure = infra_brl * D(release["infrastructure_fraction"])
        base = labor + api + infrastructure
        releases[name] = {"hours": hours, "labor": labor, "api_usd": api_usd, "api_brl": api,
                          "infra": infrastructure, "base": base, "reserve": base * reserve,
                          "total": base * (1 + reserve)}
    base = sum(r["base"] for r in releases.values())
    api = sum(r["api_brl"] for r in releases.values())
    construction = base * (1 + reserve)
    sensitivity = (base + api * D("0.50")) * (1 + reserve)
    op = data["operation"]
    support = sum(D(str(h)) * rates[r] for r, h in op["support_hours_monthly"].items())
    monthly = support + infra_usd * fx + D(op["production_ai_usd_monthly"]) * fx
    result = {"weekly": weekly, "role_hours": role_hours, "task_hours": dict(tasks),
              "total_hours": total_hours, "free_hours": D(160) - total_hours,
              "models": model_totals, "releases": releases, "base": base, "api_brl": api,
              "reserve": base * reserve, "construction": construction,
              "sensitivity": sensitivity, "sensitivity_delta": sensitivity - construction,
              "operation_monthly": monthly, "operation_three_months": monthly * op["months"],
              "construction_plus_three_months": construction + monthly * op["months"]}
    return result

if __name__ == "__main__":
    report = calculate()
    print(json.dumps(report, ensure_ascii=False, indent=2, default=str))
