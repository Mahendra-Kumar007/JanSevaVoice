from datetime import datetime
from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict, field_validator


class ComplaintCategory(str, Enum):
    ROADS = "Roads"
    WATER_SUPPLY = "Water Supply"
    GARBAGE = "Garbage"
    DRAINAGE = "Drainage"
    STREETLIGHTS = "Streetlights"
    HEALTH = "Health"
    EDUCATION = "Education"
    OTHER = "Other"


# ── Auth ───────────────────────────────────────────────────────────────────────

class DemoLoginRequest(BaseModel):
    role: str = Field("citizen", description="'citizen' or 'officer'")
    name: str = Field(..., min_length=2, max_length=120)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str


# ── Complaint ──────────────────────────────────────────────────────────────────

class ComplaintCreate(BaseModel):
    citizen_name: str = Field(..., min_length=2, max_length=120)
    title: Optional[str] = Field(None, max_length=255)
    department: Optional[str] = Field(None, max_length=100)
    category: ComplaintCategory = Field(...)
    description: str = Field(..., min_length=5, max_length=3000)
    location: str = Field(..., min_length=2, max_length=255)
    preferred_language: Optional[str] = Field("en", max_length=10)

    @field_validator("citizen_name", "description", "location", mode="before")
    @classmethod
    def strip_whitespace(cls, v: str) -> str:
        if isinstance(v, str):
            v = v.strip()
            if not v:
                raise ValueError("Field cannot be empty or only whitespace")
        return v


class StatusUpdateRequest(BaseModel):
    status: str = Field(..., description="New status value")
    action_taken: Optional[str] = Field(None, max_length=2000)
    resolution_remarks: Optional[str] = Field(None, max_length=2000)
    supporting_reference: Optional[str] = Field(None, max_length=255)
    actor_name: Optional[str] = Field(None, max_length=120)


class ReassignRequest(BaseModel):
    officer_id: str = Field(..., description="Demo officer ID from demo_officers table")
    reason: str = Field(..., min_length=2, max_length=500)
    actor_name: Optional[str] = Field(None, max_length=120)


# ── Response sub-models ────────────────────────────────────────────────────────

class TimelineEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    stage: str
    timestamp: datetime
    actor_name: Optional[str]
    actor_role: Optional[str]
    details: Optional[str]


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    timestamp: datetime
    actor_name: Optional[str]
    actor_role: Optional[str]
    action: str
    from_status: Optional[str]
    to_status: Optional[str]
    details: Optional[str]


class AssignedOfficerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    officer_id: str
    officer_name: str
    designation: str
    department: str
    office_location: Optional[str]
    contact_display: Optional[str]
    assigned_at: datetime
    is_demo_fictional: bool


class AssignmentHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    officer_id: str
    officer_name: str
    designation: str
    department: str
    assigned_at: datetime
    ended_at: Optional[datetime]
    reason_ended: Optional[str]


class ResolutionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    resolved_by_name: str
    officer_designation: Optional[str]
    department: Optional[str]
    resolved_at: datetime
    action_taken: Optional[str]
    resolution_remarks: Optional[str]
    supporting_reference: Optional[str]


class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    reference_id: str
    citizen_name: str
    title: Optional[str]
    department: Optional[str]
    category: str
    description: str
    location: str
    preferred_language: str
    status: str
    submitted_at: Optional[datetime]
    verified_service_sla_days: Optional[int]
    is_demo_data: bool
    created_at: datetime
    last_updated_at: datetime
    # Nested
    assigned_officer: Optional[AssignedOfficerResponse] = None
    resolution: Optional[ResolutionResponse] = None
    timeline_events: List[TimelineEventResponse] = []
    audit_log: List[AuditLogResponse] = []
    assignment_history: List[AssignmentHistoryResponse] = []


class DemoOfficerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    designation: str
    department: str
    office_location: Optional[str]
    contact_display: Optional[str]
    is_demo: bool
    verified: bool


class HealthResponse(BaseModel):
    status: str
    database: str
    service: str
    timestamp: datetime
