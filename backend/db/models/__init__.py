"""
backend/db/models/__init__.py

Centralized exports for all SQLAlchemy models to facilitate clean imports and Alembic autogeneration.
"""

from db.base import Base
from db.models.user import User
from db.models.session import Session
from db.models.password_reset import PasswordResetToken
from db.models.workspace import Workspace
from db.models.workspace_member import WorkspaceMember
from db.models.project import Project
from db.models.analysis import Analysis
from db.models.usage_event import UsageEvent
from db.models.subscription import Subscription
from db.models.topic import Topic, TopicSnapshot
from db.models.waitlist import WaitlistEntry
from db.models.idea import IdeaRecord
from db.models.connected_channel import ConnectedChannel
from db.models.oauth_connection import OAuthConnection
from db.models.user_preference import UserPreference
from db.models.onboarding_progress import OnboardingProgress
from db.models.visitor import VisitorEvent
from db.models.cms import CMSArticle, CMSAnnouncement, CMSTestimonial

__all__ = [
    "Base",
    "User",
    "Session",
    "PasswordResetToken",
    "Workspace",
    "WorkspaceMember",
    "Project",
    "Analysis",
    "UsageEvent",
    "Subscription",
    "Topic",
    "TopicSnapshot",
    "WaitlistEntry",
    "IdeaRecord",
    "ConnectedChannel",
    "OAuthConnection",
    "UserPreference",
    "OnboardingProgress",
    "VisitorEvent",
    "CMSArticle",
    "CMSAnnouncement",
    "CMSTestimonial"
]
