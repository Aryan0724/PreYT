"""
backend/db/models/visitor.py

Visitor telemetry model representing real-time traffic and website visits.
Stored locally in SQLite storage/preyt.db.
"""

from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from db.base import Base


class VisitorEvent(Base):
    __tablename__ = "visitor_events"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    visitor_id = Column(String(100), index=True, nullable=True)
    ip_address = Column(String(100), index=True, nullable=True)
    country = Column(String(50), nullable=True)
    city = Column(String(100), nullable=True)
    region = Column(String(100), nullable=True)
    path = Column(String(255), index=True, nullable=False, default="/")
    referrer = Column(String(500), nullable=True)
    user_agent = Column(Text, nullable=True)
    device_type = Column(String(50), nullable=True)  # desktop, mobile, tablet
    browser = Column(String(50), nullable=True)      # Chrome, Safari, etc.
    os = Column(String(50), nullable=True)           # Windows, iOS, Android, etc.
    screen_resolution = Column(String(50), nullable=True)
    user_email = Column(String(255), index=True, nullable=True)
    user_name = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
