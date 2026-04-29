from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class DepartmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None


class BusinessProcessOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    area: str
    description: str | None = None


class MetricDefinitionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    description: str | None = None
    unit: str | None = None
    value_type: str
    direction: str
    category: str


class InitiativeCreate(BaseModel):
    name: str = Field(min_length=2)
    full_description: str = Field(min_length=10)
    source_type: str = "internal_new"
    business_area: str = "customer_support"
    task_type: str = "new_ai_initiative"
    owner: str = "Developer mode"


class AnalysisCreate(BaseModel):
    user_query: str = Field(min_length=5)


class HealthOut(BaseModel):
    backend: str
    postgres: str
    ollama: str
    ollama_model: str


class AnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_query: str
    detected_business_area: str | None = None
    detected_business_process_id: int | None = None
    status: str
    created_at: datetime
    completed_at: datetime | None = None
    selected_initiatives_json: Any = None
    selected_datasets_json: Any = None
    llm_prompt: str | None = None
    llm_response: str | None = None
    final_report: str | None = None
    error_message: str | None = None
