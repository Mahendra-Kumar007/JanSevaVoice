"""
JanSeva Voice Backend API — Phase 3
Civic Technology Hackathon Demonstration Platform

DISCLAIMER: This is a prototype system for hackathon demonstration only.
Complaints are stored in a local SQLite demo database and are NOT dispatched
to actual municipal or government authorities.
"""
from datetime import datetime, timezone
import os
import secrets
import string
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import engine, Base, get_db
from app.models import (
    Complaint, DemoOfficer, AssignedOfficer,
    ResolutionDetail, TimelineEvent, AuditLog, OfficerAssignmentHistory, utc_now
)
from app.schemas import (
    ComplaintCreate, ComplaintResponse, HealthResponse,
    DemoLoginRequest, TokenResponse,
    StatusUpdateRequest, ReassignRequest,
    TimelineEventResponse, DemoOfficerResponse, AssignmentHistoryResponse,
)
from app.auth import create_access_token, require_officer, get_current_user

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="JanSeva Voice API",
    description=(
        "JanSeva Voice — Civic Technology & Grievance Redressal Demonstration Platform. "
        "NOTICE: Prototype system. NOT connected to actual government authorities."
    ),
    version="2.0.0"
)

# CORS
default_origins = (
    "http://localhost:5173,http://127.0.0.1:5173,"
    "http://localhost:3000,http://127.0.0.1:3000"
)
origins = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", default_origins).split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

VALID_STATUSES = {
    "Draft", "Submitted", "Assigned", "Under Review",
    "Action Taken", "Resolved", "Rejected", "Escalated",
}
# Officers may only move a SUBMITTED complaint through these states.
# "Draft", "Submitted" (citizen action) and "Escalated" (citizen approval of an
# escalation draft) are never set by an officer.
OFFICER_SETTABLE_STATUSES = {"Assigned", "Under Review", "Action Taken", "Resolved", "Rejected"}
TERMINAL_STATUSES = {"Resolved", "Rejected", "Escalated"}


def generate_reference_id(db: Session) -> str:
    date_str = datetime.now(timezone.utc).strftime("%Y%m%d")
    alphabet = string.ascii_uppercase + string.digits
    for _ in range(10):
        suffix = "".join(secrets.choice(alphabet) for _ in range(6))
        ref_id = f"JSV-{date_str}-{suffix}"
        if not db.query(Complaint).filter(Complaint.reference_id == ref_id).first():
            return ref_id
    micro = datetime.now(timezone.utc).strftime("%f")[:4]
    return f"JSV-{date_str}-{micro}{''.join(secrets.choice(alphabet) for _ in range(2))}"


# ── Root & Health ──────────────────────────────────────────────────────────────

@app.get("/", tags=["Root"])
def root():
    return {
        "project": "JanSeva Voice",
        "version": "2.0.0",
        "disclaimer": "Prototype for demonstration only. Not connected to actual government entities.",
        "endpoints": {"health": "/health", "complaints": "/complaints", "docs": "/docs"},
        "auth_note": "Demo-grade auth: anyone can request an officer token. Not government identity.",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
        raise HTTPException(status_code=503, detail=f"Database unreachable: {db_status}")
    return HealthResponse(
        status="healthy",
        database=db_status,
        service="JanSeva Voice Civic API",
        timestamp=datetime.now(timezone.utc),
    )


# ── Demo Auth ──────────────────────────────────────────────────────────────────

@app.post("/auth/demo-login", response_model=TokenResponse, tags=["Auth"])
def demo_login(req: DemoLoginRequest):
    """
    Issues a demo JWT for the requested role.
    SIMULATED AUTHENTICATION ONLY — no real identity verification.
    """
    allowed_roles = {"citizen", "officer"}
    role = req.role.lower().strip()
    if role not in allowed_roles:
        raise HTTPException(status_code=400, detail=f"role must be one of: {allowed_roles}")
    token = create_access_token({"sub": req.name, "role": role, "name": req.name})
    return TokenResponse(access_token=token, role=role, name=req.name)


# ── Demo Officers ──────────────────────────────────────────────────────────────

@app.get("/officers", response_model=List[DemoOfficerResponse], tags=["Officers"])
def list_officers(db: Session = Depends(get_db)):
    """Returns the fictional demo officer roster (is_demo=True, verified=False always)."""
    return db.query(DemoOfficer).all()


# ── Complaints ─────────────────────────────────────────────────────────────────

@app.post(
    "/complaints",
    response_model=ComplaintResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Complaints"],
)
def create_complaint(complaint_in: ComplaintCreate, db: Session = Depends(get_db)):
    """
    Registers a civic complaint in the local demo database.
    The record is stored as a DRAFT with no submission time, so no official
    timer can start. Use POST /complaints/{reference_id}/submit for the demo submission.
    """
    ref_id = generate_reference_id(db)
    now = utc_now()
    new_c = Complaint(
        reference_id=ref_id,
        citizen_name=complaint_in.citizen_name,
        title=complaint_in.title or f"{complaint_in.category} Grievance",
        department=complaint_in.department or complaint_in.category.value,
        category=complaint_in.category.value,
        description=complaint_in.description,
        location=complaint_in.location,
        preferred_language=complaint_in.preferred_language or "en",
        status="Draft",
        submitted_at=None,
        is_demo_data=False,
        created_at=now,
        last_updated_at=now,
    )
    try:
        db.add(new_c)
        db.flush()
        db.add(TimelineEvent(
            complaint_id=new_c.id,
            stage="Draft",
            timestamp=now,
            actor_name=complaint_in.citizen_name,
            actor_role="Citizen",
            details="Draft saved via JanSeva Voice demo backend (not officially submitted).",
        ))
        db.add(AuditLog(
            complaint_id=new_c.id,
            timestamp=now,
            actor_name=complaint_in.citizen_name,
            actor_role="Citizen",
            action="CREATE_COMPLAINT",
            from_status=None,
            to_status="Draft",
            details="Draft created via JanSeva Voice MVP.",
        ))
        db.commit()
        db.refresh(new_c)
        return new_c
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to record grievance: {e}")


@app.post(
    "/complaints/{reference_id}/submit",
    response_model=ComplaintResponse,
    tags=["Complaints"],
)
def submit_complaint(reference_id: str, db: Session = Depends(get_db)):
    """
    Demo submission: moves a Draft to 'Submitted' and records the submission time,
    which is what starts the (demo) escalation timer. This does NOT file anything
    with a real government authority.
    """
    c = db.query(Complaint).filter(Complaint.reference_id == reference_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")
    if c.status != "Draft":
        raise HTTPException(status_code=409, detail=f"Only a Draft can be submitted (current status: {c.status}).")
    now = utc_now()
    c.status = "Submitted"
    c.submitted_at = now
    c.last_updated_at = now
    db.add(TimelineEvent(
        complaint_id=c.id, stage="Submitted", timestamp=now,
        actor_name=c.citizen_name, actor_role="Citizen",
        details="Demo submission inside JanSeva Voice. Not filed with any government authority.",
    ))
    db.add(AuditLog(
        complaint_id=c.id, timestamp=now, actor_name=c.citizen_name, actor_role="Citizen",
        action="SUBMIT_COMPLAINT", from_status="Draft", to_status="Submitted",
        details="Citizen confirmed a demo submission.",
    ))
    db.commit()
    db.refresh(c)
    return c


@app.get("/complaints", response_model=List[ComplaintResponse], tags=["Complaints"])
def list_complaints(db: Session = Depends(get_db)):
    return db.query(Complaint).order_by(Complaint.created_at.desc()).all()


@app.get("/complaints/{reference_id}", response_model=ComplaintResponse, tags=["Complaints"])
def get_complaint(reference_id: str, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(
        Complaint.reference_id == reference_id.upper()
    ).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")
    return c


@app.patch(
    "/complaints/{reference_id}/status",
    response_model=ComplaintResponse,
    tags=["Complaints"],
)
def update_status(
    reference_id: str,
    update: StatusUpdateRequest,
    db: Session = Depends(get_db),
    officer_user: dict = Depends(require_officer),
):
    """Officer-only: update complaint status and optionally record resolution."""
    c = db.query(Complaint).filter(
        Complaint.reference_id == reference_id.upper()
    ).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")
    if update.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid status '{update.status}'. Must be one of {sorted(VALID_STATUSES)}.",
        )
    if update.status not in OFFICER_SETTABLE_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"Officers can only set: {sorted(OFFICER_SETTABLE_STATUSES)}.",
        )
    if c.status == "Draft":
        raise HTTPException(status_code=409, detail="This complaint is still a Draft and has not been submitted.")
    if c.status in TERMINAL_STATUSES:
        raise HTTPException(status_code=409, detail=f"Complaint is already {c.status}; its status can no longer be changed.")

    actor = update.actor_name or officer_user.get("name", "Officer (Demo)")
    now = utc_now()
    old_status = c.status
    c.status = update.status
    c.last_updated_at = now

    if update.status == "Resolved":
        if c.resolution:
            db.delete(c.resolution)
            db.flush()
        db.add(ResolutionDetail(
            complaint_id=c.id,
            resolved_by_name=actor,
            officer_designation=c.assigned_officer.designation if c.assigned_officer else None,
            department=c.department or c.category,
            resolved_at=now,
            action_taken=update.action_taken,
            resolution_remarks=update.resolution_remarks,
            supporting_reference=update.supporting_reference,
        ))

    detail_line = (update.action_taken or update.resolution_remarks or f"Status → {update.status}")
    db.add(TimelineEvent(
        complaint_id=c.id, stage=update.status, timestamp=now,
        actor_name=actor, actor_role="Officer (Demo)", details=detail_line,
    ))
    db.add(AuditLog(
        complaint_id=c.id, timestamp=now, actor_name=actor, actor_role="Officer/Admin",
        action="RESOLVE_COMPLAINT" if update.status == "Resolved" else "STATUS_UPDATE",
        from_status=old_status, to_status=update.status, details=detail_line,
    ))
    db.commit()
    db.refresh(c)
    return c


@app.post(
    "/complaints/{reference_id}/reassign",
    response_model=ComplaintResponse,
    tags=["Complaints"],
)
def reassign_officer(
    reference_id: str,
    req: ReassignRequest,
    db: Session = Depends(get_db),
    officer_user: dict = Depends(require_officer),
):
    """Officer-only: assign or reassign a demo officer to a complaint."""
    c = db.query(Complaint).filter(
        Complaint.reference_id == reference_id.upper()
    ).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")

    demo_officer = db.query(DemoOfficer).filter(DemoOfficer.id == req.officer_id).first()
    if not demo_officer:
        raise HTTPException(status_code=404, detail=f"Demo officer '{req.officer_id}' not found.")

    if c.status == "Draft":
        raise HTTPException(status_code=409, detail="This complaint is still a Draft and has not been submitted.")
    if c.status in TERMINAL_STATUSES:
        raise HTTPException(status_code=409, detail=f"Complaint is already {c.status}; it can no longer be reassigned.")

    actor = req.actor_name or officer_user.get("name", "Officer (Demo)")
    now = utc_now()
    old_status = c.status
    prev = c.assigned_officer
    prev_name = prev.officer_name if prev else None

    if prev:
        # Keep the outgoing officer in the permanent history before replacing the row.
        db.add(OfficerAssignmentHistory(
            complaint_id=c.id, officer_id=prev.officer_id, officer_name=prev.officer_name,
            designation=prev.designation, department=prev.department,
            assigned_at=prev.assigned_at, ended_at=now, reason_ended=req.reason,
        ))
        db.delete(prev)
        db.flush()

    db.add(AssignedOfficer(
        complaint_id=c.id,
        officer_id=demo_officer.id,
        officer_name=demo_officer.name,
        designation=demo_officer.designation,
        department=demo_officer.department,
        office_location=demo_officer.office_location,
        contact_display=demo_officer.contact_display,
        assigned_at=now,
        is_demo_fictional=True,
    ))

    new_status = "Assigned" if c.status == "Submitted" else c.status
    c.status = new_status
    c.last_updated_at = now

    stage = "Reassigned" if prev_name else "Assigned"
    detail = (
        f"Reassigned from {prev_name} to {demo_officer.name}. Reason: {req.reason}"
        if prev_name
        else f"Assigned to {demo_officer.name} ({demo_officer.designation}). Reason: {req.reason}"
    )
    db.add(TimelineEvent(
        complaint_id=c.id, stage=stage, timestamp=now,
        actor_name=actor, actor_role="Officer/Admin (Demo)", details=detail,
    ))
    db.add(AuditLog(
        complaint_id=c.id, timestamp=now, actor_name=actor, actor_role="Officer/Admin",
        action="REASSIGN_OFFICER" if prev_name else "ASSIGN_OFFICER",
        from_status=old_status, to_status=new_status, details=detail,
    ))
    db.commit()
    db.refresh(c)
    return c


@app.get(
    "/complaints/{reference_id}/timeline",
    response_model=List[TimelineEventResponse],
    tags=["Complaints"],
)
def get_timeline(reference_id: str, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(
        Complaint.reference_id == reference_id.upper()
    ).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")
    return c.timeline_events


@app.get(
    "/complaints/{reference_id}/assignments",
    response_model=List[AssignmentHistoryResponse],
    tags=["Complaints"],
)
def get_assignment_history(reference_id: str, db: Session = Depends(get_db)):
    """Past officers for a complaint (the current officer is in the complaint itself)."""
    c = db.query(Complaint).filter(Complaint.reference_id == reference_id.upper()).first()
    if not c:
        raise HTTPException(status_code=404, detail=f"Complaint {reference_id} not found.")
    return c.assignment_history
