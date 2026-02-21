import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { MessageCircle, Send } from 'lucide-react';

const Inbox = () => {
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    // Mock data for now
    setThreads([
      { id: '1', sender_username: 'fan_user1', message_text: 'Hey love your content!', status: 'pending' },
      { id: '2', sender_username: 'brand_collab', message_text: 'Collab?', status: 'pending' },
    ]);
  }, []);

  const handleReply = async () => {
    if (!selectedThread) return;
    try {
      await api.post('/inbox/reply', {
        account_id: 1, // Mock account ID
        thread_id: selectedThread.id,
        message: replyText
      });
      alert('Reply sent!');
      setReplyText('');
    } catch (err) {
      alert('Failed to send reply');
    }
  };

  return (
    <Layout>
      <div className="flex h-full bg-white shadow rounded-lg overflow-hidden">
        {/* Thread List */}
        <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium text-gray-900">Inbox</h2>
          </div>
          <ul className="divide-y divide-gray-200">
            {threads.map((thread) => (
              <li
                key={thread.id}
                onClick={() => setSelectedThread(thread)}
                className={`p-4 hover:bg-gray-50 cursor-pointer ${selectedThread?.id === thread.id ? 'bg-indigo-50' : ''}`}
              >
                <div className="flex space-x-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{thread.sender_username}</h3>
                      <p className="text-sm text-gray-500">Just now</p>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{thread.message_text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Message Detail */}
        <div className="flex-1 flex flex-col">
          {selectedThread ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">@{selectedThread.sender_username}</h3>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                <div className="flex justify-start mb-4">
                  <div className="bg-gray-100 rounded-lg py-2 px-4 text-sm text-gray-900 max-w-xs">
                    {selectedThread.message_text}
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                    placeholder="Type a reply..."
                  />
                  <button
                    onClick={handleReply}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <MessageCircle className="h-12 w-12 text-gray-300 mb-2" />
              <p>Select a conversation</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Inbox;
