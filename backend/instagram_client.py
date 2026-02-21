from instagrapi import Client
from typing import Optional
class InstagramClientManager:
    def __init__(self):
        self.clients = {}
    def get_client(self, username: str, password: str, proxy: Optional[str] = None) -> Client:
        if username in self.clients: return self.clients[username]
        client = Client()
        if proxy: client.set_proxy(proxy)
        try:
            client.login(username, password)
            self.clients[username] = client
            return client
        except Exception as e:
            print(f"Login failed: {e}")
            raise e
    def upload_photo(self, username, password, path, caption, proxy=None):
        return self.get_client(username, password, proxy).photo_upload(path, caption)
    def get_unread_threads(self, username, password, proxy=None):
        return self.get_client(username, password, proxy).direct_threads(amount=20, selected_filter='unread')
    def reply_dm(self, username, password, thread_id, text, proxy=None):
        return self.get_client(username, password, proxy).direct_send(text, thread_ids=[thread_id])
insta_manager = InstagramClientManager()
