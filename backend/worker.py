from datetime import datetime
import os
from celery import Celery
from sqlmodel import Session, select
from database import engine
from models import ContentItem, InstagramAccount, InboxMessage, ActionLog
from instagram_client import insta_manager
from ai_agent import generate_reply
from auth import decrypt_credential

CELERY_BROKER_URL = os.environ.get("CELERY_BROKER_URL", "redis://localhost:6379/0")
CELERY_RESULT_BACKEND = os.environ.get("CELERY_RESULT_BACKEND", "redis://localhost:6379/0")

celery = Celery(__name__)
celery.conf.broker_url = CELERY_BROKER_URL
celery.conf.result_backend = CELERY_RESULT_BACKEND

@celery.task
def publish_scheduled_content(content_id: int):
    with Session(engine) as session:
        content = session.get(ContentItem, content_id)
        if not content: return
        account = session.get(InstagramAccount, content.account_id)
        if not account: return

        log = ActionLog(account_id=account.id, action_type=f"publish_{content.type}", status="started")

        try:
            password = decrypt_credential(account.encrypted_password)
            if content.type == "post":
                insta_manager.upload_photo(account.username, password, content.media_path, content.caption, account.proxy_url)
            # Add other types (story, reel) here if implemented

            content.status = "published"
            content.published_at = datetime.utcnow()
            log.status = "success"
        except Exception as e:
            content.status = "failed"
            content.error_message = str(e)
            log.status = "failed"
            log.details = str(e)

        session.add(content)
        session.add(log)
        session.commit()

@celery.task
def check_new_dms(account_id: int):
    with Session(engine) as session:
        account = session.get(InstagramAccount, account_id)
        if not account: return

        log = ActionLog(account_id=account.id, action_type="check_dms", status="started")

        try:
            password = decrypt_credential(account.encrypted_password)
            threads = insta_manager.get_unread_threads(account.username, password, account.proxy_url)
            count = 0
            for thread in threads:
                if not session.exec(select(InboxMessage).where(InboxMessage.thread_id == thread.id)).first():
                    msg = InboxMessage(account_id=account.id, thread_id=thread.id, sender_username=thread.users[0].username, message_text=thread.last_permanent_item.text)
                    msg.reply_text = generate_reply(msg.message_text)
                    session.add(msg)
                    count += 1
            log.status = "success"
            log.details = f"Found {count} new messages"
        except Exception as e:
            log.status = "failed"
            log.details = str(e)
            print(f"Error checking DMs for {account.username}: {e}")

        session.add(log)
        session.commit()
