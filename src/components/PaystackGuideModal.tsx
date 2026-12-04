import React from 'react';
import { useApp } from '../context/AppContext';
import { X, CreditCard, ShieldCheck } from 'lucide-react';

export const PaystackGuideModal: React.FC = () => {
  const { isPaystackModalOpen, setIsPaystackModalOpen } = useApp();

  if (!isPaystackModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paystack Payment Preparation"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070D1D]/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-900">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B1329] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold">Paystack Rental Payment Architecture</h2>
              <p className="text-xs text-slate-300">Modular server-verified payment integration blueprint</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsPaystackModalOpen(false)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div className="font-bold text-emerald-950 flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Server-Side Verification Guarantee</span>
            </div>
            <p className="text-xs leading-relaxed text-emerald-900">
              No fake transactions are ever recorded as real payments. When live Paystack keys are configured, the client initiates checkout with <code className="font-mono">VITE_PAYSTACK_PUBLIC_KEY</code>, and the Express backend verifies the reference directly against Paystack using <code className="font-mono">PAYSTACK_SECRET_KEY</code> before activating any subscription.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Server Verification Endpoint Pattern (server.ts)
            </h3>
            <pre className="p-4 rounded-xl bg-[#0B1329] text-slate-200 font-mono text-xs overflow-x-auto">{`app.post('/api/payments/verify', async (req, res) => {
  const { reference, businessId, planId } = req.body;
  const verifyRes = await fetch(
    \`https://api.paystack.co/transaction/verify/\${encodeURIComponent(reference)}\`,
    { headers: { Authorization: \`Bearer \${process.env.PAYSTACK_SECRET_KEY}\` } }
  );
  const payload = await verifyRes.json();
  if (payload.status && payload.data?.status === 'success') {
    // Update subscriptions & payment_records via Supabase service role on server
    return res.json({ verified: true, data: payload.data });
  }
  return res.status(400).json({ verified: false });
});`}</pre>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsPaystackModalOpen(false)}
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
