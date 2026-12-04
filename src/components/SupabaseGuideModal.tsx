import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Database, Shield, Copy, Check, Download } from 'lucide-react';
import schemaSql from '../../supabase/schema.sql?raw';

export const SupabaseGuideModal: React.FC = () => {
  const { isSupabaseModalOpen, setIsSupabaseModalOpen, isSupabaseConnected, showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!isSupabaseModalOpen) return null;

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(schemaSql);
      setCopied(true);
      showToast('Full Supabase SQL script copied to clipboard');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Copy failed — select the SQL text manually');
    }
  };

  const handleDownloadSql = () => {
    const blob = new Blob([schemaSql], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tutorsem_digital_mall_supabase_schema.sql';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded SQL schema file');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Supabase Architecture and Schema"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070D1D]/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-900">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B1329] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold">Supabase Integration & Full SQL Script</h2>
              <p className="text-xs text-slate-300">
                Status: {isSupabaseConnected ? 'Connected via Environment Keys' : 'Awaiting Environment Keys (.env)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSupabaseModalOpen(false)}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-[#0B1329] flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Security & Row Level Security Policy Summary</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Run the complete SQL script below in your Supabase SQL Editor. It creates all tables, indexes, signup triggers, Row Level Security policies, folder-scoped storage policies (<code className="font-mono text-[#0B1329]">store-assets</code>), and initial departments and rental plans. Service-role keys are never placed in frontend code.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Required Environment Variables (.env)
            </h3>
            <pre className="p-4 rounded-xl bg-[#0B1329] text-slate-200 font-mono text-xs overflow-x-auto">{`VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"`}</pre>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Complete Supabase SQL Script (/supabase/schema.sql)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSql}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .sql</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#E0AD2B]" />}
                  <span>{copied ? 'Copied!' : 'Copy Full SQL'}</span>
                </button>
              </div>
            </div>
            <pre className="p-4 rounded-xl bg-[#0B1329] text-slate-200 font-mono text-xs overflow-x-auto max-h-80 overflow-y-auto leading-relaxed">
              {schemaSql}
            </pre>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(false)}
              className="px-5 py-2.5 rounded-lg bg-[#0B1329] text-white text-xs font-semibold hover:bg-[#131F42]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
