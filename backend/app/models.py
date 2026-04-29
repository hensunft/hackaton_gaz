from sqlalchemy import DateTime, Float, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)


class BusinessProcess(Base):
    __tablename__ = "business_processes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    area: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)


class AIInitiative(Base):
    __tablename__ = "ai_initiatives"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(240))
    source_type: Mapped[str] = mapped_column(String(40))
    department_id: Mapped[int | None] = mapped_column(ForeignKey("departments.id"))
    business_process_id: Mapped[int | None] = mapped_column(ForeignKey("business_processes.id"))
    business_area: Mapped[str | None] = mapped_column(String(120))
    task_type: Mapped[str | None] = mapped_column(String(120))
    short_description: Mapped[str | None] = mapped_column(Text)
    full_description: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(40))
    model_type: Mapped[str | None] = mapped_column(String(120))
    input_data_types: Mapped[str | None] = mapped_column(Text)
    output_data_types: Mapped[str | None] = mapped_column(Text)
    infrastructure_requirements: Mapped[str | None] = mapped_column(Text)
    estimated_latency_ms: Mapped[int | None] = mapped_column(Integer)
    estimated_cost_per_1000_requests: Mapped[float | None] = mapped_column(Numeric(12, 2))
    estimated_monthly_cost: Mapped[float | None] = mapped_column(Numeric(14, 2))
    performance_score: Mapped[float | None] = mapped_column(Float)
    risk_level: Mapped[str | None] = mapped_column(String(40))
    risk_description: Mapped[str | None] = mapped_column(Text)
    implementation_complexity: Mapped[str | None] = mapped_column(String(40))
    expected_business_effect: Mapped[str | None] = mapped_column(Text)
    limitations: Mapped[str | None] = mapped_column(Text)
    owner: Mapped[str | None] = mapped_column(String(160))
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())

    department: Mapped[Department | None] = relationship()
    business_process: Mapped[BusinessProcess | None] = relationship()
    metrics: Mapped[list["InitiativeMetric"]] = relationship(back_populates="initiative")
    risks: Mapped[list["RiskAssessment"]] = relationship(back_populates="initiative")


class MetricDefinition(Base):
    __tablename__ = "metric_definitions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(50), unique=True)
    name: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    unit: Mapped[str | None] = mapped_column(String(40))
    value_type: Mapped[str] = mapped_column(String(40))
    direction: Mapped[str] = mapped_column(String(40))
    category: Mapped[str] = mapped_column(String(80))


class InitiativeMetric(Base):
    __tablename__ = "initiative_metrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    initiative_id: Mapped[int] = mapped_column(ForeignKey("ai_initiatives.id"))
    metric_definition_id: Mapped[int] = mapped_column(ForeignKey("metric_definitions.id"))
    metric_value: Mapped[float | None] = mapped_column(Numeric(14, 3))
    metric_text_value: Mapped[str | None] = mapped_column(Text)
    calculated_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
    source: Mapped[str | None] = mapped_column(String(120))

    initiative: Mapped[AIInitiative] = relationship(back_populates="metrics")
    definition: Mapped[MetricDefinition] = relationship()


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    initiative_id: Mapped[int] = mapped_column(ForeignKey("ai_initiatives.id"))
    risk_category: Mapped[str] = mapped_column(String(120))
    risk_level: Mapped[str] = mapped_column(String(40))
    description: Mapped[str | None] = mapped_column(Text)
    mitigation_measures: Mapped[str | None] = mapped_column(Text)

    initiative: Mapped[AIInitiative] = relationship(back_populates="risks")


class AnalysisRequest(Base):
    __tablename__ = "analysis_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_query: Mapped[str] = mapped_column(Text)
    detected_business_area: Mapped[str | None] = mapped_column(String(120))
    detected_business_process_id: Mapped[int | None] = mapped_column(ForeignKey("business_processes.id"))
    status: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[str | None] = mapped_column(DateTime(timezone=True))
    selected_initiatives_json: Mapped[dict | list | None] = mapped_column(JSONB)
    selected_datasets_json: Mapped[dict | list | None] = mapped_column(JSONB)
    llm_prompt: Mapped[str | None] = mapped_column(Text)
    llm_response: Mapped[str | None] = mapped_column(Text)
    final_report: Mapped[str | None] = mapped_column(Text)
    error_message: Mapped[str | None] = mapped_column(Text)
