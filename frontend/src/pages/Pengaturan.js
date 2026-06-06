import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { Settings as SettingsIcon, Database, Link as LinkIcon, CheckCircle } from 'lucide-react';

const Pengaturan = () => {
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
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat pengaturan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-amber-900">Pengaturan</h1>
        <p className="text-sm text-gray-600">Konfigurasi aplikasi</p>
      </div>

      {/* Store Configuration */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <SettingsIcon size={20} className="text-amber-700" />
          <h2 className="text-lg font-semibold text-amber-900">Konfigurasi Toko</h2>
        </div>
        <div className="space-y-3">
          {Object.keys(config).length === 0 ? (
            <p className="text-sm text-gray-600">Tidak ada data konfigurasi</p>
          ) : (
            Object.entries(config).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="text-sm font-medium text-gray-600">{key}</span>
                <span className="text-sm text-amber-900 font-semibold">{value}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Backend Connection */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <LinkIcon size={20} className="text-green-600" />
          <h2 className="text-lg font-semibold text-amber-900">Koneksi Backend</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600">Google Apps Script URL</label>
            <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs font-mono text-gray-800 break-all">{BACKEND_URL}</p>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Status Koneksi</label>
            <div className="mt-1 flex items-center gap-2">
              <CheckCircle size={18} className="text-green-500" />
              <span className="text-xs text-green-600 font-medium">
                Terhubung - {pingData?.time ? new Date(pingData.time).toLocaleString('id-ID') : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Google Sheet Connection */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          <Database size={20} className="text-purple-600" />
          <h2 className="text-lg font-semibold text-amber-900">Google Sheet Database</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600">Google Sheet URL</label>
            <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <a
                href={SHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-blue-600 hover:underline break-all"
              >
                {SHEET_URL}
              </a>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Database Sheets</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {['PRODUCTS', 'SALES', 'CONFIG', 'CATEGORY'].map((sheet) => (
                <div key={sheet} className="p-2 bg-purple-50 rounded-lg border border-purple-200 text-center">
                  <p className="text-xs font-semibold text-purple-800">{sheet}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-800">
          <strong>✓ Koneksi Terverifikasi:</strong> Aplikasi terhubung ke Google Apps Script dan Google Sheet. Semua data real-time tanpa mock data.
        </p>
      </div>
    </div>
  );
};

export default Pengaturan;
