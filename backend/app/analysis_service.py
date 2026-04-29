from decimal import Decimal
from datetime import date, datetime
from typing import Any

from sqlalchemy import Select, func, or_, select, text
from sqlalchemy.orm import Session

from app.models import AIInitiative, BusinessProcess, InitiativeMetric
from app.search_service import search_open_models


AREA_KEYWORDS: dict[str, list[str]] = {
    "anti_fraud": ["мошен", "fraud", "антифрод", "подозр", "транзакц", "операц", "карта"],
    "call_center": ["звон", "трубк", "оператор", "колл", "очеред", "ожидан", "контакт"],
    "customer_support": ["поддерж", "обращ", "чат", "бот", "клиент", "запрос"],
    "scoring": ["скоринг", "кредит", "заявк", "дефолт"],
    "documents": ["документ", "скан", "ocr", "извлеч", "анкета"],
    "client_sentiment": ["тональ", "настроен", "негатив", "эмоц", "жалоб"],
}


def to_plain(value: Any) -> Any:
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, dict):
        return {key: to_plain(item) for key, item in value.items()}
    if isinstance(value, list):
        return [to_plain(item) for item in value]
    return value


def detect_business_process(db: Session, query: str) -> BusinessProcess | None:
    lowered = query.lower()
    best_area = "customer_support"
    best_score = 0
    for area, keywords in AREA_KEYWORDS.items():
        score = sum(1 for keyword in keywords if keyword in lowered)
        if score > best_score:
            best_area = area
            best_score = score
    return db.scalar(select(BusinessProcess).where(BusinessProcess.area == best_area))


def initiative_to_dict(initiative: AIInitiative) -> dict[str, Any]:
    metrics = {
        metric.definition.code: {
            "value": to_plain(metric.metric_value),
            "unit": metric.definition.unit,
            "name": metric.definition.name,
            "direction": metric.definition.direction,
        }
        for metric in initiative.metrics
    }
    return {
        "id": initiative.id,
        "name": initiative.name,
        "source_type": initiative.source_type,
        "department": initiative.department.name if initiative.department else None,
        "business_process": initiative.business_process.name if initiative.business_process else None,
        "business_area": initiative.business_area,
        "task_type": initiative.task_type,
        "short_description": initiative.short_description,
        "full_description": initiative.full_description,
        "status": initiative.status,
        "model_type": initiative.model_type,
        "input_data_types": initiative.input_data_types,
        "output_data_types": initiative.output_data_types,
        "infrastructure_requirements": initiative.infrastructure_requirements,
        "estimated_latency_ms": initiative.estimated_latency_ms,
        "estimated_cost_per_1000_requests": to_plain(initiative.estimated_cost_per_1000_requests),
        "estimated_monthly_cost": to_plain(initiative.estimated_monthly_cost),
        "performance_score": initiative.performance_score,
        "risk_level": initiative.risk_level,
        "risk_description": initiative.risk_description,
        "implementation_complexity": initiative.implementation_complexity,
        "expected_business_effect": initiative.expected_business_effect,
        "limitations": initiative.limitations,
        "owner": initiative.owner,
        "created_at": to_plain(initiative.created_at),
        "updated_at": to_plain(initiative.updated_at),
        "metrics": metrics,
        "risks": [
            {
                "category": risk.risk_category,
                "level": risk.risk_level,
                "description": risk.description,
                "mitigation_measures": risk.mitigation_measures,
            }
            for risk in initiative.risks
        ],
    }


def build_initiative_query(
    source_type: str | None = None,
    department: int | None = None,
    business_area: str | None = None,
    business_process: int | None = None,
    status: str | None = None,
    risk_level: str | None = None,
    task_type: str | None = None,
    search: str | None = None,
) -> Select[tuple[AIInitiative]]:
    query = select(AIInitiative).order_by(AIInitiative.id)
    if source_type:
        query = query.where(AIInitiative.source_type == source_type)
    if department:
        query = query.where(AIInitiative.department_id == department)
    if business_area:
        query = query.where(AIInitiative.business_area == business_area)
    if business_process:
        query = query.where(AIInitiative.business_process_id == business_process)
    if status:
        query = query.where(AIInitiative.status == status)
    if risk_level:
        query = query.where(AIInitiative.risk_level == risk_level)
    if task_type:
        query = query.where(AIInitiative.task_type == task_type)
    if search:
        pattern = f"%{search.lower()}%"
        query = query.where(
            or_(
                func.lower(AIInitiative.name).like(pattern),
                func.lower(AIInitiative.short_description).like(pattern),
                func.lower(AIInitiative.full_description).like(pattern),
                func.lower(AIInitiative.task_type).like(pattern),
            )
        )
    return query


def select_relevant_initiatives(db: Session, user_query: str, process: BusinessProcess | None) -> list[AIInitiative]:
    lowered = user_query.lower()
    conditions = []
    if process:
        conditions.append(AIInitiative.business_area == process.area)
        conditions.append(AIInitiative.business_process_id == process.id)
    for keyword in [word for words in AREA_KEYWORDS.values() for word in words if word in lowered]:
        pattern = f"%{keyword}%"
        conditions.append(func.lower(AIInitiative.name).like(pattern))
        conditions.append(func.lower(AIInitiative.short_description).like(pattern))
        conditions.append(func.lower(AIInitiative.task_type).like(pattern))
    query = select(AIInitiative).where(or_(*conditions)).limit(5) if conditions else select(AIInitiative).limit(5)
    items = list(db.scalars(query).unique())
    if len(items) < 2 and process:
        fallback = list(db.scalars(select(AIInitiative).where(AIInitiative.business_area == process.area).limit(5)).unique())
        for item in fallback:
            if item.id not in {existing.id for existing in items}:
                items.append(item)
    return items[:5]


def aggregate_test_data(db: Session, area: str | None) -> list[dict[str, Any]]:
    if area == "anti_fraud":
        tx = db.execute(text("""
            SELECT count(*) total,
                   sum(CASE WHEN is_suspicious THEN 1 ELSE 0 END) suspicious,
                   sum(CASE WHEN is_confirmed_fraud THEN 1 ELSE 0 END) confirmed_fraud,
                   round(avg(amount), 2) avg_amount
            FROM test_transactions
        """)).mappings().one()
        patterns = db.execute(text("SELECT severity, count(*) count FROM test_fraud_patterns GROUP BY severity")).mappings().all()
        return [{"dataset": "test_transactions", "summary": to_plain(dict(tx))}, {"dataset": "test_fraud_patterns", "summary": to_plain([dict(row) for row in patterns])}]
    if area in {"call_center", "customer_support", "client_sentiment"}:
        calls = db.execute(text("""
            SELECT count(*) total,
                   round(avg(waiting_time_seconds), 1) avg_waiting_seconds,
                   sum(CASE WHEN dropped_before_operator THEN 1 ELSE 0 END) dropped_calls,
                   count(*) FILTER (WHERE sentiment = 'negative') negative_calls
            FROM test_call_records
        """)).mappings().one()
        chats = db.execute(text("""
            SELECT count(*) total,
                   sum(CASE WHEN resolved_by_bot THEN 1 ELSE 0 END) resolved_by_bot,
                   sum(CASE WHEN transferred_to_operator THEN 1 ELSE 0 END) transferred_to_operator,
                   round(avg(satisfaction_score), 1) avg_satisfaction
            FROM test_chatbot_dialogs
        """)).mappings().one()
        return [{"dataset": "test_call_records", "summary": to_plain(dict(calls))}, {"dataset": "test_chatbot_dialogs", "summary": to_plain(dict(chats))}]
    if area == "scoring":
        scoring = db.execute(text("SELECT default_risk_bucket, count(*) count FROM test_credit_applications GROUP BY default_risk_bucket")).mappings().all()
        return [{"dataset": "test_credit_applications", "summary": to_plain([dict(row) for row in scoring])}]
    if area == "documents":
        docs = db.execute(text("""
            SELECT count(*) total,
                   round(avg(pages_count), 1) avg_pages,
                   sum(CASE WHEN manual_review_required THEN 1 ELSE 0 END) manual_review_required
            FROM test_documents
        """)).mappings().one()
        return [{"dataset": "test_documents", "summary": to_plain(dict(docs))}]
    return [{"dataset": "demo_catalog", "summary": {"note": "Подобраны общие демо-данные каталога инициатив."}}]


def build_prompt(user_query: str, process: BusinessProcess | None, initiatives: list[AIInitiative], datasets: list[dict[str, Any]]) -> str:
    initiative_payload = [initiative_to_dict(item) for item in initiatives]
    open_search = search_open_models(user_query)
    return f"""
Ты аналитический ассистент демонстрационной информационной системы банка.
Не утверждай, что реальные ML-модели были обучены или запущены. Анализ выполняется только по описаниям, метрикам и агрегированным тестовым данным.

Запрос пользователя:
{user_query}

Определенный бизнес-процесс:
{process.name if process else "не определен"} / {process.area if process else "unknown"}

Отобранные ИИ-инициативы:
{initiative_payload}

Агрегированные тестовые данные:
{datasets}

Mock-результаты внешнего поиска открытых моделей:
{open_search}

Сформируй отчет на русском языке со строгими разделами:
1. Краткое описание проблемы
2. Определенный бизнес-процесс
3. Какие модели были отобраны
4. Какие тестовые данные использовались
5. Какие метрики были оценены: NPV, PI, DPP, ARR и технические параметры
6. Сравнение моделей
7. Демонстрационная финансовая оценка с пометкой, что это не точный расчет банка
8. Риски внедрения и меры снижения
9. Ограничения анализа
10. Итоговая рекомендация
11. Какие дополнительные данные желательно собрать
""".strip()
