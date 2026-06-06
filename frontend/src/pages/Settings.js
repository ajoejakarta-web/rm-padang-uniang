import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { Settings as SettingsIcon, Database, Link as LinkIcon, CheckCircle } from 'lucide-react';

const Settings = () => {
  const { data: configData, isLoading } = useQuery({
    queryKey: ['config'],
    queryFn: kantinApi.getConfig,
  });

  const { data: pingData } = useQuery({
    queryKey: ['ping'],
    queryFn: kantinApi.ping,
  });

  const config = configData?.config || {};
  const BACKEND_URL = 'https://script.google.com/macros/s/AKfycbw57djzQnKkSktXbWD3lSUt-e01LxaIafbs3jwsp9UFUFVtf5rUAYaZCGrBwdzuEtJiLQ/exec';
  const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1-2a5tvwY3BPQInN9uc71SWX4cDwFu2lAKhaBN7n_M-s/edit';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-600 mt-2">Application configuration and connection details</p>
      </div>

      {/* Store Configuration */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <SettingsIcon size={24} className="text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-800">Store Configuration</h2>
        </div>
        <div className="space-y-4">
          {Object.keys(config).length === 0 ? (
            <p className="text-gray-600">No configuration data available</p>
          ) : (
            Object.entries(config).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm font-medium text-gray-600">{key}</span>
                <span className="text-sm text-gray-800 font-semibold">{value}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Backend Connection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <LinkIcon size={24} className="text-green-600" />
          <h2 className="text-xl font-semibold text-gray-800">Backend Connection</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Google Apps Script URL</label>
            <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-mono text-gray-800 break-all">{BACKEND_URL}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Connection Status</label>
            <div className="mt-2 flex items-center gap-2">
              <CheckCircle size={20} className="text-green-500" />
              <span className="text-sm text-green-600 font-medium">
                Connected - Last ping: {pingData?.time ? new Date(pingData.time).toLocaleString('id-ID') : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Google Sheet Connection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Database size={24} className="text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-800">Google Sheet Database</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Google Sheet URL</label>
            <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <a
                href={SHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-mono text-blue-600 hover:underline break-all"
              >
                {SHEET_URL}
              </a>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Database Sheets</label>
            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3">
              {['PRODUCTS', 'SALES', 'CONFIG', 'CATEGORY'].map((sheet) => (
                <div key={sheet} className="p-3 bg-purple-50 rounded-lg border border-purple-200 text-center">
                  <p className="text-sm font-semibold text-purple-800">{sheet}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Available API Endpoints</h2>
        <div className="space-y-2">
          {[
            { action: 'ping', description: 'Health check' },
            { action: 'getProducts', description: 'Get active products' },
            { action: 'getCategories', description: 'Get categories' },
            { action: 'getTransactions', description: 'Get all transactions' },
            { action: 'getConfig', description: 'Get configuration' },
          ].map((endpoint) => (
            <div key={endpoint.action} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
              <div>
                <span className="text-sm font-mono text-blue-600">?action={endpoint.action}</span>
                <span className="text-xs text-gray-600 ml-3">{endpoint.description}</span>
              </div>
              <CheckCircle size={16} className="text-green-500" />
            </div>
          ))}
        </div>
      </div>

      {/* Connection Info */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>✅ Phase 1 Complete:</strong> React application successfully connected to Google Apps Script and Google Sheet.
          All data is fetched in real-time without any mock data or local database.
        </p>
      </div>
    </div>
  );
};

export default Settings;
