import asyncio
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session, selectinload

from app.analysis_service import (
    aggregate_test_data,
    build_initiative_query,
    build_prompt,
    detect_business_process,
    initiative_to_dict,
    select_relevant_initiatives,
)
from app.config import settings
from app.database import get_db
from app.models import AIInitiative, AnalysisRequest, BusinessProcess, Department, InitiativeMetric, MetricDefinition, RiskAssessment
from app.ollama_service import check_ollama, generate_report
from app.schemas import AnalysisCreate, AnalysisOut, BusinessProcessOut, DepartmentOut, HealthOut, InitiativeCreate, MetricDefinitionOut


app = FastAPI(title="AI Initiatives Bank Demo", version="0.1.0")
analysis_lock = asyncio.Lock()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthOut)
async def health(db: Session = Depends(get_db)) -> HealthOut:
    postgres = "ok"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        postgres = "unavailable"
    return HealthOut(backend="ok", postgres=postgres, ollama=await check_ollama(), ollama_model=settings.ollama_model)


@app.get("/api/departments", response_model=list[DepartmentOut])
def get_departments(db: Session = Depends(get_db)) -> list[Department]:
    return list(db.scalars(select(Department).order_by(Department.id)))


@app.get("/api/business-processes", response_model=list[BusinessProcessOut])
def get_business_processes(db: Session = Depends(get_db)) -> list[BusinessProcess]:
    return list(db.scalars(select(BusinessProcess).order_by(BusinessProcess.id)))


@app.get("/api/metrics", response_model=list[MetricDefinitionOut])
def get_metrics(db: Session = Depends(get_db)) -> list[MetricDefinition]:
    return list(db.scalars(select(MetricDefinition).order_by(MetricDefinition.id)))


@app.get("/api/initiatives")
def get_initiatives(
    source_type: str | None = None,
    department: int | None = None,
    business_area: str | None = None,
    business_process: int | None = None,
    status: str | None = None,
    risk_level: str | None = None,
    task_type: str | None = None,
    search: str | None = None,
    npv_min: float | None = None,
    pi_min: float | None = None,
    dpp_max: float | None = None,
    arr_min: float | None = None,
    sort_by: str = Query("id", pattern="^(id|NPV|PI|DPP|ARR|risk|cost)$"),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    query = build_initiative_query(source_type, department, business_area, business_process, status, risk_level, task_type, search)
    query = query.options(
        selectinload(AIInitiative.department),
        selectinload(AIInitiative.business_process),
        selectinload(AIInitiative.metrics).selectinload(InitiativeMetric.definition),
        selectinload(AIInitiative.risks),
    )
    initiatives = list(db.scalars(query).unique())
    result = [initiative_to_dict(item) for item in initiatives]
    if npv_min is not None:
        result = [item for item in result if (item["metrics"].get("NPV", {}).get("value") or 0) >= npv_min]
    if pi_min is not None:
        result = [item for item in result if (item["metrics"].get("PI", {}).get("value") or 0) >= pi_min]
    if dpp_max is not None:
        result = [item for item in result if (item["metrics"].get("DPP", {}).get("value") or 999999) <= dpp_max]
    if arr_min is not None:
        result = [item for item in result if (item["metrics"].get("ARR", {}).get("value") or 0) >= arr_min]
    if sort_by in {"NPV", "PI", "DPP", "ARR"}:
        reverse = sort_by != "DPP"
        result.sort(key=lambda item: item["metrics"].get(sort_by, {}).get("value") or 0, reverse=reverse)
    elif sort_by == "risk":
        order = {"low": 1, "medium": 2, "high": 3, "critical": 4}
        result.sort(key=lambda item: order.get(item.get("risk_level") or "", 99))
    elif sort_by == "cost":
        result.sort(key=lambda item: item.get("estimated_monthly_cost") or 0)
    return result


@app.get("/api/initiatives/{initiative_id}")
def get_initiative(initiative_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    initiative = db.scalar(
        select(AIInitiative)
        .where(AIInitiative.id == initiative_id)
        .options(
            selectinload(AIInitiative.department),
            selectinload(AIInitiative.business_process),
            selectinload(AIInitiative.metrics).selectinload(InitiativeMetric.definition),
            selectinload(AIInitiative.risks),
        )
    )
    if not initiative:
        raise HTTPException(status_code=404, detail="ИИ-инициатива не найдена")
    return initiative_to_dict(initiative)


@app.post("/api/initiatives", status_code=201)
def create_initiative(payload: InitiativeCreate, db: Session = Depends(get_db)) -> dict[str, Any]:
    process = db.scalar(select(BusinessProcess).where(BusinessProcess.area == payload.business_area)) or db.scalar(select(BusinessProcess).order_by(BusinessProcess.id))
    department = db.scalar(select(Department).where(Department.name == "Центр данных и ИИ")) or db.scalar(select(Department).order_by(Department.id))
    text_size = len(payload.full_description)
    estimated_monthly_cost = 900000 + min(text_size, 1000) * 2500
    initiative = AIInitiative(
        name=payload.name,
        source_type=payload.source_type,
        department_id=department.id if department else None,
        business_process_id=process.id if process else None,
        business_area=process.area if process else payload.business_area,
        task_type=payload.task_type,
        short_description=payload.full_description[:180],
        full_description=payload.full_description,
        status="idea",
        model_type="to be defined",
        input_data_types="description from developer mode",
        output_data_types="demo effect estimate",
        infrastructure_requirements="Будет уточнено после технического обследования",
        estimated_latency_ms=300,
        estimated_cost_per_1000_requests=12.0,
        estimated_monthly_cost=estimated_monthly_cost,
        performance_score=0.7,
        risk_level="medium",
        risk_description="Автоматическая предварительная оценка, требуется экспертная проверка.",
        implementation_complexity="medium",
        expected_business_effect="Ожидаемый эффект будет уточнен после пилота.",
        limitations="Добавлено через developer mode, метрики рассчитаны демонстрационно.",
        owner=payload.owner,
    )
    db.add(initiative)
    db.flush()
    metrics = {"NPV": round(20 + text_size / 18, 1), "PI": 1.25, "DPP": 15.0, "ARR": 18.0}
    definitions = {metric.code: metric for metric in db.scalars(select(MetricDefinition))}
    for code, value in metrics.items():
        db.add(InitiativeMetric(initiative_id=initiative.id, metric_definition_id=definitions[code].id, metric_value=value, source="auto_developer_mode"))
    db.add(
        RiskAssessment(
            initiative_id=initiative.id,
            risk_category="Предварительная оценка",
            risk_level="medium",
            description="Проект создан администратором, требуется валидация данных и финансовых вводных.",
            mitigation_measures="Провести пилот и заменить auto-метрики расчетными значениями.",
        )
    )
    db.commit()
    return get_initiative(initiative.id, db)


@app.post("/api/analysis", response_model=AnalysisOut)
async def create_analysis(payload: AnalysisCreate, db: Session = Depends(get_db)) -> AnalysisRequest:
    if analysis_lock.locked():
        raise HTTPException(status_code=409, detail="Анализ уже выполняется. Ollama в демо-режиме обрабатывает один запрос за раз.")

    request = AnalysisRequest(user_query=payload.user_query, status="running")
    db.add(request)
    db.commit()
    db.refresh(request)

    async with analysis_lock:
        try:
            process = detect_business_process(db, payload.user_query)
            initiatives = select_relevant_initiatives(db, payload.user_query, process)
            if not initiatives:
                request.status = "not_found"
                request.error_message = "Подходящих инициатив в базе нет. Добавьте новую инициативу через developer mode."
                request.completed_at = datetime.now(timezone.utc)
                db.commit()
                db.refresh(request)
                return request

            datasets = aggregate_test_data(db, process.area if process else None)
            prompt = build_prompt(payload.user_query, process, initiatives, datasets)
            report = await generate_report(prompt)
            if not report:
                raise RuntimeError("Ollama вернула пустой ответ")

            request.detected_business_area = process.area if process else None
            request.detected_business_process_id = process.id if process else None
            request.selected_initiatives_json = [initiative_to_dict(item) for item in initiatives]
            request.selected_datasets_json = datasets
            request.llm_prompt = prompt
            request.llm_response = report
            request.final_report = report
            request.status = "completed"
            request.completed_at = datetime.now(timezone.utc)
            db.commit()
            db.refresh(request)
            return request
        except httpx.HTTPError as exc:
            request.status = "failed"
            request.error_message = f"LLM-сервер Ollama недоступен или ответил с ошибкой: {exc}"
            request.completed_at = datetime.now(timezone.utc)
            db.commit()
            raise HTTPException(status_code=503, detail=request.error_message) from exc
        except Exception as exc:
            request.status = "failed"
            request.error_message = str(exc)
            request.completed_at = datetime.now(timezone.utc)
            db.commit()
            raise HTTPException(status_code=500, detail=request.error_message) from exc


@app.get("/api/analysis", response_model=list[AnalysisOut])
def get_analysis_history(db: Session = Depends(get_db)) -> list[AnalysisRequest]:
    return list(db.scalars(select(AnalysisRequest).order_by(AnalysisRequest.created_at.desc()).limit(50)))


@app.get("/api/analysis/{analysis_id}", response_model=AnalysisOut)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)) -> AnalysisRequest:
    request = db.get(AnalysisRequest, analysis_id)
    if not request:
        raise HTTPException(status_code=404, detail="Отчет не найден")
    return request
