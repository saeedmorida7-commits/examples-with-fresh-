from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlmodel import Session, select
from typing import List, Annotated
from datetime import timedelta
import shutil
import os
from database import create_db_and_tables, SessionDep
from models import User, UserCreate, Token, InstagramAccount, InstagramAccountCreate, ContentItem, ContentCreate, InboxMessage, InboxReply
from auth import create_access_token, get_current_user, get_password_hash, verify_password, ACCESS_TOKEN_EXPIRE_MINUTES, encrypt_credential
from instagram_client import insta_manager
from ai_agent import generate_caption

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    os.makedirs("media", exist_ok=True)
    yield

app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.post("/auth/token", response_model=Token)
async def login(form_data: UserCreate, session: SessionDep):
    user = session.exec(select(User).where(User.username == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.hashed_password): raise HTTPException(status_code=401)
    return {"access_token": create_access_token(data={"sub": user.username}, expires_delta=timedelta(minutes=30)), "token_type": "bearer"}

@app.post("/accounts", response_model=InstagramAccount)
async def create_account(account: InstagramAccountCreate, user: Annotated[User, Depends(get_current_user)], session: SessionDep):
    # Encrypt the password before storing
    encrypted = encrypt_credential(account.password)
    db_account = InstagramAccount(username=account.username, encrypted_password=encrypted, proxy_url=account.proxy_url, user_id=user.id)
    session.add(db_account)
    session.commit()
    session.refresh(db_account)
    return db_account

@app.get("/accounts", response_model=List[InstagramAccount])
async def get_accounts(user: Annotated[User, Depends(get_current_user)]): return user.accounts

@app.post("/content/schedule", response_model=ContentItem)
async def schedule(content: ContentCreate, user: Annotated[User, Depends(get_current_user)], session: SessionDep):
    db_content = ContentItem(account_id=content.account_id, type=content.type, media_path=content.media_path, caption=content.caption, status="scheduled", scheduled_at=content.scheduled_at)
    session.add(db_content)
    session.commit()
    session.refresh(db_content)
    return db_content

@app.post("/upload")
async def upload_file(file: UploadFile = File(...), user: Annotated[User, Depends(get_current_user)] = None):
    file_location = f"media/{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    return {"filename": file.filename, "path": file_location}
