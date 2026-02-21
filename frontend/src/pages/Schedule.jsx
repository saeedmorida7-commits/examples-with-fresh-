import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import { Plus, Upload, Wand2, Calendar } from 'lucide-react';

const Schedule = () => {
  const [scheduledItems, setScheduledItems] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    account_id: '',
    type: 'post',
    media_path: '',
    caption: '',
    scheduled_at: ''
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchAccounts();
    // fetchScheduledItems();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get('/accounts');
      setAccounts(res.data);
      if (res.data.length > 0) setFormData(prev => ({ ...prev, account_id: res.data[0].id }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);
    setUploading(true);

    try {
      const res = await api.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData({ ...formData, media_path: res.data.path });
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateCaption = async () => {
    // Mock AI call for now or real if backend ready
    try {
        const prompt = prompt("Enter a topic for the caption:");
        if (prompt) {
            const res = await api.post('/content/generate-caption', null, { params: { prompt } });
            setFormData({ ...formData, caption: res.data.caption });
        }
    } catch (e) {
        alert("Failed to generate caption");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/content/schedule', formData);
      setShowForm(false);
      setFormData({
        account_id: accounts[0]?.id || '',
        type: 'post',
        media_path: '',
        caption: '',
        scheduled_at: ''
      });
      alert('Content scheduled!');
    } catch (err) {
      alert('Failed to schedule content');
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Schedule Content</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create New
        </button>
      </div>

      {showForm && (
        <div className="bg-white shadow sm:rounded-lg p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Account</label>
              <select
                value={formData.account_id}
                onChange={(e) => setFormData({...formData, account_id: e.target.value})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.username}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Media Upload</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileUpload} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, MP4 up to 10MB</p>
                </div>
              </div>
              {uploading && <p className="text-sm text-gray-500 mt-2">Uploading...</p>}
              {formData.media_path && <p className="text-sm text-green-500 mt-2">File uploaded: {formData.media_path}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Caption</label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <textarea
                    value={formData.caption}
                    onChange={(e) => setFormData({...formData, caption: e.target.value})}
                    rows={3}
                    className="flex-1 block w-full rounded-none rounded-l-md border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 border"
                    placeholder="Write a caption..."
                />
                <button
                    type="button"
                    onClick={handleGenerateCaption}
                    className="-ml-px relative inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 text-sm font-medium rounded-r-md text-gray-700 bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <Wand2 className="h-5 w-5 text-gray-400" aria-hidden="true" />
                  <span>AI</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Schedule Time</label>
              <input
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) => setFormData({...formData, scheduled_at: e.target.value})}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
              />
            </div>

            <button type="submit" disabled={!formData.media_path} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400">
              Schedule Post
            </button>
          </form>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
           <li className="px-4 py-4 text-center text-gray-500">No upcoming items.</li>
        </ul>
      </div>
    </Layout>
  );
};

export default Schedule;
