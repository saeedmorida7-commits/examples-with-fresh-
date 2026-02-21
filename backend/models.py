from typing import Optional, List
from datetime import datetime
from sqlmodel import Field, SQLModel, Relationship
from sqlalchemy import Column, String, JSON

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True)
    hashed_password: str
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    accounts: List["InstagramAccount"] = Relationship(back_populates="user")

class InstagramAccount(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True)
    encrypted_password: str
    proxy_url: Optional[str] = None
    is_active: bool = Field(default=True)
    last_login: Optional[datetime] = None
    settings: Optional[dict] = Field(default={}, sa_column=Column(JSON))
    user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    user: Optional[User] = Relationship(back_populates="accounts")
    content_items: List["ContentItem"] = Relationship(back_populates="account")

class ContentItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    account_id: int = Field(foreign_key="instagramaccount.id")
    type: str
    media_path: str
    caption: Optional[str] = None
    status: str = Field(default="draft")
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    error_message: Optional[str] = None
    account: Optional[InstagramAccount] = Relationship(back_populates="content_items")

class InboxMessage(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    account_id: int = Field(foreign_key="instagramaccount.id")
    thread_id: str
    sender_username: str
    message_text: str
    reply_text: Optional[str] = None
    status: str = Field(default="pending")
    received_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(SQLModel):
    username: str
    password: str
    email: Optional[str] = None

class Token(SQLModel):
    access_token: str
    token_type: str

class InstagramAccountCreate(SQLModel):
    username: str
    password: str
    proxy_url: Optional[str] = None

class ContentCreate(SQLModel):
    account_id: int
    type: str
    media_path: str
    caption: Optional[str] = None
    scheduled_at: Optional[datetime] = None

class InboxReply(SQLModel):
    account_id: int
    thread_id: str
    message: str

class ActionLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    account_id: int = Field(foreign_key="instagramaccount.id")
    action_type: str # post, story, dm_check, dm_reply
    status: str # success, failed
    details: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
