from typing import Annotated
from fastapi import Depends
from sqlmodel import Session, SQLModel, create_engine
import os

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./test.db")
engine = create_engine(DATABASE_URL)
def get_session():
    with Session(engine) as session:
        yield session
SessionDep = Annotated[Session, Depends(get_session)]
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
