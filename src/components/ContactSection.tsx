import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Mail, MessageCircle, MapPin, Globe, Send, Copy } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { settings, showToast } = useApp();

  const supportEmail = settings.supportEmail || 'tutorsemno1@gmail.com';
  const supportPhone = settings.supportPhone || '+234 911 527 5892';
  const supportAddress =
    settings.supportAddress || 'Head Office: Nigeria · Serving Businesses in Nigeria & Overseas';

  const digitsOnly = supportPhone.replace(/[^0-9]/g, '');
  const waNumber = digitsOnly.startsWith('234')
    ? digitsOnly
    : digitsOnly.startsWith('0')
    ? `234${digitsOnly.slice(1)}`
    : `234${digitsOnly}`;
  const telHref = `tel:+${waNumber}`;

  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [subject, setSubject] = useState('Space Rental & Mall Inquiry');
  const [message, setMessage] = useState('');

  const composedBody = [
    senderName ? `Name: ${senderName}` : null,
    senderContact ? `Contact: ${senderContact}` : null,
    `Subject: ${subject}`,
    '',
    message || 'Hello TUTORSEM DIGITAL MALL, I would like to make an inquiry.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const whatsappHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(composedBody)}`;
  const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    `[TUTORSEM DIGITAL MALL] ${subject}`
  )}&body=${encodeURIComponent(composedBody)}`;

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied: ${value}`);
    } catch {
      showToast(`${label}: ${value}`);
    }
  };

  return (
    <section id="contact-section" className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Direct Contact Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
                Direct Mall Desk
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] mt-1.5">
                Contact TUTORSEM DIGITAL MALL
              </h2>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Have questions about renting a digital space, listing your business, or partnering with us? Reach our team directly by phone, WhatsApp, or email.
              </p>
            </div>

            <div className="space-y-3.5">
              {/* WhatsApp Channel */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500">WhatsApp Direct</div>
                    <div className="text-sm font-bold text-[#0B1329] tabular-nums truncate">
                      {supportPhone}
                    </div>
                  </div>
                </div>
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                    'Hello TUTORSEM DIGITAL MALL, I would like to inquire about a digital space.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Chat WhatsApp
                </a>
              </div>

              {/* Phone Call Channel */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#9F6F09]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500">Phone Line</div>
                    <div className="text-sm font-bold text-[#0B1329] tabular-nums truncate">
                      {supportPhone}
                    </div>
                  </div>
                </div>
                <a
                  href={telHref}
                  className="px-4 py-2 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Call Now
                </a>
              </div>

              {/* Email Channel */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[#0B1329]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500">Official Email</div>
                    <div className="text-sm font-bold text-[#0B1329] truncate">{supportEmail}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(supportEmail, 'Email')}
                    aria-label="Copy support email"
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-[#0B1329] text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    Email Us
                  </a>
                </div>
              </div>

              {/* Head Office & Coverage */}
              <div className="p-4 rounded-xl bg-[#0B1329] text-white border border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
                  <Globe className="w-4 h-4" />
                  <span>Operations & Coverage</span>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-slate-200">
                  <MapPin className="w-4 h-4 text-[#E0AD2B] shrink-0 mt-0.5" />
                  <span>{supportAddress}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Head office located in Nigeria, proudly serving businesses operating across Nigeria and overseas.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Message Composer */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div>
              <h3 className="text-xl font-extrabold text-[#0B1329]">Send a Direct Message</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Compose your inquiry below and launch it straight to our WhatsApp ({supportPhone}) or Email ({supportEmail}).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Name</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Full name or business name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#0B1329]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Phone or Email
                </label>
                <input
                  type="text"
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="Phone number or email address"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#0B1329]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Inquiry Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#0B1329]"
              >
                <option value="Space Rental & Mall Inquiry">Space Rental &amp; Mall Inquiry</option>
                <option value="Business Storefront Support">Business Storefront Support</option>
                <option value="International / Overseas Business Listing">
                  International / Overseas Business Listing
                </option>
                <option value="Partnership & Advertising">Partnership &amp; Advertising</option>
                <option value="Customer Feedback">Customer Feedback</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#0B1329] resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>

              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Send className="w-4 h-4 text-[#E0AD2B]" />
                <span>Send via Email</span>
              </a>

              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-[#0B1329] font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#9F6F09]" />
                <span>Call {supportPhone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
