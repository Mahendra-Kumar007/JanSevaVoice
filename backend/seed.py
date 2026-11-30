"""
Idempotent demo data seed for JanSeva Voice backend.
Run: python seed.py

Seeds fictional demo officers and demo complaints.
All demo data is clearly tagged is_demo_data=True.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timezone, timedelta
from app.database import engine, Base, SessionLocal
from app.models import (
    Complaint, DemoOfficer, AssignedOfficer,
    ResolutionDetail, TimelineEvent, AuditLog, utc_now
)


DEMO_OFFICERS_DATA = [
    {
        "id": "off-ramesh-001",
        "name": "Ramesh Kumar (Demo)",
        "designation": "Assistant Engineer (Demo)",
        "department": "Roads & Infrastructure",
        "office_location": "Municipal Ward Office, Zone 3",
        "contact_display": "Available via CPGRAMS / Official Portal",
    },
    {
        "id": "off-priya-002",
        "name": "Priya Sharma (Demo)",
        "designation": "Junior Engineer – Water (Demo)",
        "department": "Water Supply & Sanitation",
        "office_location": "Jal Board Sub-Division Office, Zone 2",
        "contact_display": "Available via CPGRAMS / Official Portal",
    },
    {
        "id": "off-sunil-003",
        "name": "Sunil Verma (Demo)",
        "designation": "Sanitation Supervisor (Demo)",
        "department": "Garbage & Solid Waste Management",
        "office_location": "MCD Sanitation Office, Sector 7",
        "contact_display": "Available via CPGRAMS / Official Portal",
    },
    {
        "id": "off-anjali-004",
        "name": "Anjali Singh (Demo)",
        "designation": "Executive Engineer (Demo)",
        "department": "Drainage & Storm Water",
        "office_location": "PWD Office, Circle 1",
        "contact_display": "Available via CPGRAMS / Official Portal",
    },
]


DEMO_COMPLAINTS_DATA = [
    {
        "reference_id": "JSV-DEMO-1001",
        "citizen_name": "Asha Devi (Demo)",
        "title": "Pothole on Main Market Road",
        "department": "Roads & Infrastructure",
        "category": "Roads",
        "description": "Large pothole near Main Market intersection causing accidents. Present for over 3 weeks.",
        "location": "Ward 14, Main Market Road, Near Hanuman Mandir",
        "status": "Resolved",
        "days_ago": 15,
        "officer_id": "off-ramesh-001",
        "resolution": {
            "action_taken": "Road patching completed by PWD contractor on Day 12.",
            "remarks": "Pothole repaired with bituminous mix. Quality inspection done.",
            "ref": "PWD/ROADS/2026/0441 (Demo Reference)",
        },
    },
    {
        "reference_id": "JSV-DEMO-1002",
        "citizen_name": "Ramesh Thakur (Demo)",
        "title": "No Water Supply for 4 Days",
        "department": "Water Supply & Sanitation",
        "category": "Water Supply",
        "description": "Entire lane has not received municipal water supply for 4 days. Residents forced to buy water.",
        "location": "Sector 9, Lane 4, Near Govt School",
        "status": "Under Review",
        "days_ago": 7,
        "officer_id": "off-priya-002",
        "resolution": None,
    },
    {
        "reference_id": "JSV-DEMO-1003",
        "citizen_name": "Fatima Begum (Demo)",
        "title": "Garbage Not Collected for 10 Days",
        "department": "Garbage & Solid Waste Management",
        "category": "Garbage",
        "description": "Municipal garbage truck has not visited our locality for 10 days. Waste overflowing.",
        "location": "Mohalla Qutab Nagar, Block C",
        "status": "Overdue",
        "days_ago": 12,
        "officer_id": None,
        "resolution": None,
    },
    {
        "reference_id": "JSV-DEMO-1004",
        "citizen_name": "Suresh Babu (Demo)",
        "title": "Broken Streetlight — Safety Risk at Night",
        "department": "Streetlights",
        "category": "Streetlights",
        "description": "Three streetlights near primary school are non-functional creating safety risk.",
        "location": "Primary School Road, Ward 7",
        "status": "Assigned",
        "days_ago": 5,
        "officer_id": "off-ramesh-001",
        "resolution": None,
    },
    {
        "reference_id": "JSV-DEMO-1005",
        "citizen_name": "Meena Devi (Demo)",
        "title": "Blocked Drain Causing Flooding",
        "department": "Drainage & Storm Water",
        "category": "Drainage",
        "description": "Main storm drain blocked with debris. Minor flooding in front of 6 houses after rain.",
        "location": "Housing Colony Block D, Near Park",
        "status": "Action Taken",
        "days_ago": 8,
        "officer_id": "off-anjali-004",
        "resolution": None,
    },
    {
        "reference_id": "JSV-DEMO-1006",
        "citizen_name": "Vikram Singh (Demo)",
        "title": "Garbage Dumping in Open Plot — Health Hazard",
        "department": "Garbage & Solid Waste Management",
        "category": "Garbage",
        "description": "Residents illegally dumping garbage in vacant plot. Breeding mosquitoes and rats.",
        "location": "Plot 44, Industrial Area, Phase 2",
        "status": "Submitted",
        "days_ago": 2,
        "officer_id": None,
        "resolution": None,
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Seed demo officers
        for od in DEMO_OFFICERS_DATA:
            existing = db.query(DemoOfficer).filter(DemoOfficer.id == od["id"]).first()
            if not existing:
                db.add(DemoOfficer(
                    id=od["id"],
                    name=od["name"],
                    designation=od["designation"],
                    department=od["department"],
                    office_location=od["office_location"],
                    contact_display=od["contact_display"],
                    is_demo=True,
                    verified=False,
                ))
                print(f"  Seeded officer: {od['name']}")
        db.commit()

        # Seed demo complaints
        now = datetime.now(timezone.utc)
        for cd in DEMO_COMPLAINTS_DATA:
            existing = db.query(Complaint).filter(
                Complaint.reference_id == cd["reference_id"]
            ).first()
            if existing:
                print(f"  Skipping (already exists): {cd['reference_id']}")
                continue

            submitted_at = now - timedelta(days=cd["days_ago"])
            c = Complaint(
                reference_id=cd["reference_id"],
                citizen_name=cd["citizen_name"],
                title=cd["title"],
                department=cd["department"],
                category=cd["category"],
                description=cd["description"],
                location=cd["location"],
                preferred_language="en",
                status=cd["status"],
                submitted_at=submitted_at,
                is_demo_data=True,
                created_at=submitted_at,
                last_updated_at=now - timedelta(days=max(0, cd["days_ago"] - 2)),
            )
            db.add(c)
            db.flush()

            # Timeline
            db.add(TimelineEvent(
                complaint_id=c.id, stage="Submitted", timestamp=submitted_at,
                actor_name=cd["citizen_name"], actor_role="Citizen",
                details="DEMO DATA — Not an official government record. Fictional entry for hackathon demonstration.",
            ))
            db.add(AuditLog(
                complaint_id=c.id, timestamp=submitted_at,
                actor_name=cd["citizen_name"], actor_role="Citizen",
                action="CREATE_COMPLAINT", from_status=None, to_status="Submitted",
                details="Demo complaint seeded.",
            ))

            if cd["officer_id"]:
                off = db.query(DemoOfficer).filter(DemoOfficer.id == cd["officer_id"]).first()
                if off:
                    assigned_at = submitted_at + timedelta(days=1)
                    db.add(AssignedOfficer(
                        complaint_id=c.id, officer_id=off.id,
                        officer_name=off.name, designation=off.designation,
                        department=off.department, office_location=off.office_location,
                        contact_display=off.contact_display, assigned_at=assigned_at,
                        is_demo_fictional=True,
                    ))
                    db.add(TimelineEvent(
                        complaint_id=c.id, stage="Assigned", timestamp=assigned_at,
                        actor_name="Officer Admin (Demo)", actor_role="Officer/Admin (Demo)",
                        details=f"Assigned to {off.name} ({off.designation}) — fictional demo record.",
                    ))

            if cd["status"] == "Resolved" and cd.get("resolution"):
                r = cd["resolution"]
                resolved_at = submitted_at + timedelta(days=cd["days_ago"] - 1)
                db.add(ResolutionDetail(
                    complaint_id=c.id,
                    resolved_by_name=DEMO_OFFICERS_DATA[0]["name"],
                    officer_designation=DEMO_OFFICERS_DATA[0]["designation"],
                    department=cd["department"],
                    resolved_at=resolved_at,
                    action_taken=r["action_taken"],
                    resolution_remarks=r["remarks"],
                    supporting_reference=r["ref"],
                ))
                db.add(TimelineEvent(
                    complaint_id=c.id, stage="Resolved", timestamp=resolved_at,
                    actor_name=DEMO_OFFICERS_DATA[0]["name"], actor_role="Officer (Demo)",
                    details=r["action_taken"],
                ))

            print(f"  Seeded complaint: {cd['reference_id']} ({cd['status']})")

        db.commit()
        print("\nSeed complete.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
