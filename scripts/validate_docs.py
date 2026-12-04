"""Validação documental local. Não acessa rede nem executa produto/harness."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from collections import Counter
from decimal import Decimal
import hashlib
import json
import re
import sys
sys.dont_write_bytecode = True
from planning_report import calculate, money, ROOT

def check(condition, message):
    if not condition:
        raise ValueError(message)

def frontmatter(path):
    content = path.read_text(encoding="utf-8")
    match = re.match(r"\A---\n(.*?)\n---\n", content, re.S)
    check(match is not None, f"Metadados ausentes: {path.relative_to(ROOT)}")
    fields = {}
    for line in match[1].splitlines():
        key, sep, value = line.partition(":")
        check(bool(sep) and key not in fields, f"Metadado inválido: {path}")
        value = value.strip()
        if value.startswith('"'):
            value = json.loads(value)
        elif value in ("true", "false"):
            value = value == "true"
        fields[key] = value
    return fields

def brl(value):
    parts = money(value).split(".")
    whole = f"{int(parts[0]):,}".replace(",", ".")
    return "R$ " + whole + "," + parts[1]

def table_row(text, label):
    lines = [line for line in text.splitlines() if line.startswith("| " + label + " |")]
    check(len(lines) == 1, f"Linha única ausente: {label}")
    return [cell.strip().replace("**", "") for cell in lines[0].strip("|").split("|")]

def main():
    docs = list((ROOT / "docs").rglob("*.md"))
    rule_paths = list((ROOT / ".cursor/rules").glob("*.mdc"))
    skill_paths = list((ROOT / ".cursor/skills").glob("*/SKILL.md"))
    markdown = [ROOT / "README.md", ROOT / "AGENTS.md"] + docs + rule_paths + skill_paths
    ids, links = [], 0
    for path in markdown:
        text = path.read_text(encoding="utf-8")
        check(bool(text.strip()), f"Arquivo vazio: {path.relative_to(ROOT)}")
        check(not any(marker in text for marker in ["\ufffd", "\u00c3\u00a7", "\u00e2\u20ac"]), f"Codificação suspeita: {path}")
        if path in docs:
            header = re.search(r"Identificador: (DOC-\d+) \| Versão: ([\d.]+) \| Status: (DRAFT|IN_REVIEW|APPROVED|DEPRECATED) \| Atualização: (\d{4}-\d{2}-\d{2})", text)
            check(header is not None, f"Cabeçalho ausente: {path.relative_to(ROOT)}")
            ids.append(header[1])
            check("Histórico:" in text, f"Histórico ausente: {path}")
        # Links inline usados neste repositório; não é parser completo de Markdown.
        for target in re.findall(r"\]\(([^)]+)\)", text):
            target = target.strip().strip("<>")
            if target.startswith("#") or urlsplit(target).scheme:
                continue
            location = unquote(target.split("#")[0])
            check((path.parent / location).resolve().exists(), f"Link quebrado: {path.relative_to(ROOT)} -> {target}")
            links += 1
    check(all(n == 1 for n in Counter(ids).values()), "IDs documentais duplicados")
    required_docs = [
        "docs/09-GOVERNANCE/AI_ENGINEERING_POLICY.md",
        "docs/09-GOVERNANCE/CONTEXT_MAP.md",
        "docs/09-GOVERNANCE/DEVELOPMENT_WORKFLOW.md",
        "docs/03-ARCHITECTURE/ENGINEERING_STANDARDS.md",
        "docs/04-DESIGN/UI_GUIDELINES.md",
        "docs/07-QUALITY/QUALITY_GATES.md",
        "docs/08-OPERATIONS/OPERATIONS_POLICY.md",
        "docs/00-QUICKSTART/PROJECT_REGISTRY.md",
    ]
    for relative in required_docs:
        check((ROOT / relative).is_file(), f"Documento metodológico ausente: {relative}")
    agents_text = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    for expected in ["CONTEXT_MAP.md", "DEVELOPMENT_WORKFLOW.md", "AI_ENGINEERING_POLICY.md"]:
        check(expected in agents_text, f"AGENTS sem rota obrigatória: {expected}")
    for path in skill_paths:
        fields = frontmatter(path)
        check(set(fields).issubset({"name", "description", "license", "metadata", "allowed-tools"}), f"Campo desconhecido: {path}")
        check(fields.get("name") == path.parent.name, f"Nome de skill divergente: {path}")
        check(bool(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", fields["name"])), f"Nome inválido: {path}")
        check(len(fields["name"]) <= 64, f"Nome longo: {path}")
        check(isinstance(fields.get("description"), str) and 0 < len(fields["description"]) <= 1024, f"Descrição inválida: {path}")
        check("[TODO:" not in path.read_text(encoding="utf-8"), f"Scaffold incompleto: {path}")
    for path in rule_paths:
        fields = frontmatter(path)
        check(isinstance(fields.get("alwaysApply"), bool), f"alwaysApply inválido: {path}")
        check(bool(fields.get("description")), f"Descrição ausente: {path}")
        check(set(fields).issubset({"description", "alwaysApply", "globs"}), f"Campo desconhecido: {path}")

    result = calculate()
    costs = (ROOT / "docs/08-OPERATIONS/COSTS.md").read_text(encoding="utf-8")
    for release, values in result["releases"].items():
        label = "R1 incremental" if release == "R1" else release
        row = table_row(costs, label)
        expected = [brl(values[k]) for k in ["labor", "api_brl", "infra", "base", "reserve", "total"]]
        check(row[1:] == expected, f"Custo documental divergente: {label}")
    row = table_row(costs, "Construção")
    expected = [brl(sum(r["labor"] for r in result["releases"].values())), brl(result["api_brl"]),
                brl(sum(r["infra"] for r in result["releases"].values())), brl(result["base"]),
                brl(result["reserve"]), brl(result["construction"])]
    check(row[1:] == expected, "Total de construção divergente")
    for key in ["sensitivity", "operation_monthly", "operation_three_months", "construction_plus_three_months"]:
        check(brl(result[key]) in costs, f"Total não reconciliado: {key}")
    for model, values in result["models"].items():
        row = table_row(costs, model)
        check(int(row[1]) == values["calls"], f"Chamadas divergentes: {model}")
        check(int(row[2].replace(".", "")) == values["input"], f"Entrada divergente: {model}")
        check(int(row[3].replace(".", "")) == values["output"], f"Saída divergente: {model}")
        check(Decimal(row[4].replace(",", ".")) == values["usd"], f"Custo API divergente: {model}")

    tasks = (ROOT / "docs/09-GOVERNANCE/tasks.md").read_text(encoding="utf-8")
    ledger = json.loads((ROOT / "docs/09-GOVERNANCE/planning.json").read_text(encoding="utf-8"))
    observed = []
    for line in tasks.splitlines():
        match = re.match(r"\| ([1-4]) — (T\d+(?:[.-][A-Za-z0-9]+)?)", line)
        if match:
            cells = [c.strip() for c in line.strip("|").split("|")]
            hours = list(map(int, cells[1:5]))
            check(sum(hours) == int(cells[5]), "Soma de parcela incorreta")
            observed.append((int(match[1]), match[2], hours))
    expected = [(e["week"], e["task"], [e["hours"][r] for r in ["F", "A", "S", "P"]]) for e in ledger["allocations"]]
    check(observed == expected, "Alocação Markdown diverge da fonte numérica")
    for task in ["T01", "T02", "T03", "T04", "T05", "T06-N", "T06-F", "T07", "T08", "T09", "T10"]:
        row = table_row(tasks, task)
        sub = [v for k, v in result["task_hours"].items() if k == task or k.startswith(task + ".")]
        hours = [sum(v[r] for v in sub) for r in ["F", "A", "S", "P"]]
        expected_hours = "/".join(str(int(h)) for h in hours) + f" ({int(sum(hours))})"
        check(row[3] == expected_hours, f"Horas agregadas divergentes: {task}")
    cases_text = (ROOT / "docs/07-QUALITY/VALIDATION.md").read_text(encoding="utf-8")
    cases = re.findall(r"^\| (TEST-\d+) /", cases_text, re.M)
    check(len(cases) == len(set(cases)) == 17, "IDs de testes ausentes ou duplicados")
    for path in docs:
        for case in re.findall(r"TEST-\d+", path.read_text(encoding="utf-8")):
            check(case in cases, f"Caso inexistente: {case}")
    catalog_text = (ROOT / "docs/02-REQUIREMENTS/USE_CASES_AND_EXCEPTIONS.md").read_text(encoding="utf-8")
    security_text = (ROOT / "docs/07-QUALITY/SECURITY_BASELINE.md").read_text(encoding="utf-8")
    for label, text, pattern, expected in [
        ("casos de uso", catalog_text, r"^\| UC-\d+ \|", 12),
        ("exceções", catalog_text, r"^\| EX-\d+ \|", 10),
        ("controles de segurança", security_text, r"^\| SEC-\d+ \|", 12),
        ("casos de abuso", security_text, r"^\| ABUSE-\d+ \|", 12),
    ]:
        identifiers = re.findall(pattern, text, re.M)
        check(len(identifiers) == expected, f"Quantidade divergente de {label}")
    foundation_text = (ROOT / "docs/09-GOVERNANCE/FOUNDATION_APPROVED_DECISIONS.md").read_text(encoding="utf-8")
    foundation_decisions = re.findall(r"^\| (FND-DEC\d+) \|", foundation_text, re.M)
    check(len(foundation_decisions) == len(set(foundation_decisions)) == 7,
          "Decisões aprovadas da fundação ausentes ou duplicadas")
    implementation_text = (ROOT / "docs/09-GOVERNANCE/IMPLEMENTATION_APPROVED_DECISIONS.md").read_text(encoding="utf-8")
    implementation_decisions = re.findall(r"^\| (IMP-DEC\d+) \|", implementation_text, re.M)
    check(len(implementation_decisions) == len(set(implementation_decisions)) == 24,
          "Decisões aprovadas de implementação ausentes ou duplicadas")
    quickstart_prompt = (ROOT / "docs/00-QUICKSTART/IMPLEMENTATION_QUICKSTART_PROMPT.md").read_text(encoding="utf-8")
    for phase in ["FASE A", "FASE B", "FASE C", "FASE D", "FASE E", "FASE F"]:
        check(phase in quickstart_prompt, f"Prompt executável sem {phase}")

    manifest = json.loads((ROOT / "docs/07-QUALITY/source-hashes.json").read_text(encoding="utf-8"))
    local_support = set(json.loads((ROOT / "docs/01-SOURCES/local-support.json").read_text(encoding="utf-8"))["files"])
    check(local_support.issubset(manifest), "Apoio local sem hash registrado")
    preserved_sources, absent_support = 0, []
    for name, expected_hash in manifest.items():
        if name in local_support and not (ROOT / name).exists():
            absent_support.append(name)
            continue
        check((ROOT / name).is_file(), f"Fonte obrigatória ausente: {name}")
        check(hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected_hash, f"Original alterado: {name}")
        preserved_sources += 1
    print(json.dumps({"result": "PASS", "markdown_files": len(markdown), "documents_with_unique_ids": len(ids),
                      "local_links": links, "rules": len(rule_paths), "skills": len(skill_paths),
                      "planned_product_harness_cases": len(cases), "use_cases": 12, "exceptions": 10,
                      "security_controls": 12, "abuse_cases": 12, "methodology_documents": len(required_docs),
                      "approved_foundation_decisions": len(foundation_decisions),
                      "approved_implementation_decisions": len(implementation_decisions),
                      "source_hashes_preserved": preserved_sources,
                      "optional_local_support_absent": absent_support,
                      "hours": str(result["total_hours"]), "free_hours": str(result["free_hours"]),
                      "construction_brl": money(result["construction"]),
                      "scope": "Documentação, metadados, capacidade e cálculos; sem rede/produto/IDE"}, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
