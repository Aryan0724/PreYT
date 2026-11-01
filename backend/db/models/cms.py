"""
backend/db/models/cms.py

CMS models for PreYT dynamic content management:
- Articles & Guides (Blog posts)
- Site Announcements & Notification Banners
- Creator Testimonials & Case Studies
- Niche Packaging Playbooks
Stored locally in SQLite storage/preyt.db.
"""

from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean
from sqlalchemy.sql import func
from db.base import Base


class CMSArticle(Base):
    __tablename__ = "cms_articles"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    slug = Column(String(150), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=False, default="YouTube SEO")
    category_slug = Column(String(100), nullable=False, default="youtube-seo")
    read_time = Column(String(50), nullable=False, default="5 min read")
    author_name = Column(String(100), nullable=False, default="PreYT Intelligence")
    author_role = Column(String(100), nullable=False, default="Algorithmic Research")
    featured_image_url = Column(Text, nullable=True)
    tags = Column(String(255), nullable=True, default="YouTube,CTR,Packaging")
    content = Column(Text, nullable=False)
    is_published = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class CMSAnnouncement(Base):
    __tablename__ = "cms_announcements"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    badge = Column(String(50), nullable=False, default="NEW")
    message = Column(String(255), nullable=False)
    link_url = Column(String(255), nullable=False, default="/tools/youtube-feed-preview")
    variant = Column(String(50), nullable=False, default="gradient-red")
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class CMSTestimonial(Base):
    __tablename__ = "cms_testimonials"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    creator_name = Column(String(100), nullable=False)
    channel_handle = Column(String(100), nullable=False)
    avatar_url = Column(Text, nullable=True)
    subscriber_count = Column(String(50), nullable=True)
    before_ctr = Column(String(20), nullable=True)
    after_ctr = Column(String(20), nullable=True)
    quote = Column(Text, nullable=False)
    is_featured = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
