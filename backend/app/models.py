from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    reference_id = Column(String(32), unique=True, index=True, nullable=False)
    citizen_name = Column(String(120), nullable=False)
    # title: short heading for the complaint
    title = Column(String(255), nullable=True)
    # department: human-readable dept label (e.g. "Roads & Infrastructure")
    department = Column(String(100), nullable=True)
    # category: backend enum value (e.g. "Roads")
    category = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(255), nullable=False)
    preferred_language = Column(String(10), default="en", nullable=False)
    status = Column(String(50), default="Draft", nullable=False)
    # submitted_at: set when citizen explicitly submits (not just draft)
    submitted_at = Column(DateTime(timezone=True), nullable=True)
    # verified_service_sla_days: overrides default 10-day threshold when set by an officer
    verified_service_sla_days = Column(Integer, nullable=True)
    is_demo_data = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    last_updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    timeline_events = relationship("TimelineEvent", back_populates="complaint", cascade="all, delete-orphan", order_by="TimelineEvent.timestamp")
    audit_log = relationship("AuditLog", back_populates="complaint", cascade="all, delete-orphan", order_by="AuditLog.timestamp")
    assigned_officer = relationship("AssignedOfficer", back_populates="complaint", uselist=False, cascade="all, delete-orphan")
    resolution = relationship("ResolutionDetail", back_populates="complaint", uselist=False, cascade="all, delete-orphan")
    assignment_history = relationship("OfficerAssignmentHistory", back_populates="complaint", cascade="all, delete-orphan", order_by="OfficerAssignmentHistory.assigned_at")


class DemoOfficer(Base):
    """Fictional demo officers used for demonstration purposes only."""
    __tablename__ = "demo_officers"

    id = Column(String(32), primary_key=True)
    name = Column(String(120), nullable=False)
    designation = Column(String(120), nullable=False)
    department = Column(String(100), nullable=False)
    office_location = Column(String(200), nullable=True)
    contact_display = Column(String(120), nullable=True)
    is_demo = Column(Boolean, default=True, nullable=False)
    verified = Column(Boolean, default=False, nullable=False)  # Always False for demo officers


class AssignedOfficer(Base):
    """Officer assignment record for a complaint. Always fictional/demo in this MVP."""
    __tablename__ = "assigned_officers"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, unique=True)
    officer_id = Column(String(32), ForeignKey("demo_officers.id"), nullable=False)
    officer_name = Column(String(120), nullable=False)
    designation = Column(String(120), nullable=False)
    department = Column(String(100), nullable=False)
    office_location = Column(String(200), nullable=True)
    contact_display = Column(String(120), nullable=True)
    assigned_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    is_demo_fictional = Column(Boolean, default=True, nullable=False)

    complaint = relationship("Complaint", back_populates="assigned_officer")


class ResolutionDetail(Base):
    """Resolution record for a complaint — written by officer in demo mode."""
    __tablename__ = "resolution_details"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, unique=True)
    resolved_by_name = Column(String(120), nullable=False)
    officer_designation = Column(String(120), nullable=True)
    department = Column(String(100), nullable=True)
    resolved_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    action_taken = Column(Text, nullable=True)
    resolution_remarks = Column(Text, nullable=True)
    supporting_reference = Column(String(255), nullable=True)

    complaint = relationship("Complaint", back_populates="resolution")


class TimelineEvent(Base):
    __tablename__ = "timeline_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    stage = Column(String(50), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    actor_name = Column(String(120), nullable=True)
    actor_role = Column(String(80), nullable=True)
    details = Column(Text, nullable=True)

    complaint = relationship("Complaint", back_populates="timeline_events")


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    actor_name = Column(String(120), nullable=True)
    actor_role = Column(String(80), nullable=True)
    action = Column(String(80), nullable=False)
    from_status = Column(String(50), nullable=True)
    to_status = Column(String(50), nullable=True)
    details = Column(Text, nullable=True)

    complaint = relationship("Complaint", back_populates="audit_log")


class OfficerAssignmentHistory(Base):
    """Every officer a complaint has been assigned to, including past ones.

    The current assignment lives in AssignedOfficer; when a complaint is
    reassigned, the outgoing officer is copied here with ended_at set so the
    reassignment history is never lost.
    """
    __tablename__ = "officer_assignment_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, index=True)
    officer_id = Column(String(32), nullable=False)
    officer_name = Column(String(120), nullable=False)
    designation = Column(String(120), nullable=False)
    department = Column(String(100), nullable=False)
    assigned_at = Column(DateTime(timezone=True), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    reason_ended = Column(String(500), nullable=True)

    complaint = relationship("Complaint", back_populates="assignment_history")
