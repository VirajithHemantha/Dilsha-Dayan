import React, { useCallback, useEffect, useState } from 'react';
import { fetchRsvps, RsvpRow } from './googleSheets';
import { motion } from 'motion/react';
import { Copy, CheckCircle, Link as LinkIcon, ArrowRight, MessageSquare, Users, RefreshCw } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [prefix, setPrefix] = useState('Mr. & Mrs.');
  const [guestName, setGuestName] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadRsvps = useCallback(async () => {
    setRsvpLoading(true);
    try {
      const rows = await fetchRsvps();
      setRsvps(rows.reverse());
      setRsvpError('');
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load RSVPs: ', err);
      setRsvpError('Could not load RSVPs. Make sure the Apps Script is redeployed.');
    } finally {
      setRsvpLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRsvps();
    const id = setInterval(loadRsvps, 30000);
    return () => clearInterval(id);
  }, [loadRsvps]);

  const totalGuests = rsvps.reduce((sum, r) => sum + r.guests, 0);

  const prefixes = [
    'Mr.',
    'Mrs.',
    'Miss',
    'Mr. & Mrs.',
    'Family',
    'Dear'
  ];

  const handleGenerate = () => {
    if (!guestName.trim()) return;
    
    // Construct the link using the current origin
    const url = new URL(window.location.origin);
    url.searchParams.set('prefix', prefix);
    url.searchParams.set('name', guestName.trim());
    
    setGeneratedLink(url.toString());
    setCopiedLink(false);
    setCopiedMessage(false);
  };

  const getFullMessage = () => {
    return `Dear ${prefix} ${guestName.trim()} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${generatedLink}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ Dilsha & Dayan`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(getFullMessage());
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    } catch (err) {
      console.error('Failed to copy message: ', err);
    }
  };

  return (
    <div className="min-h-screen bg-brand-ivory flex flex-col items-center justify-center gap-8 p-6 relative overflow-hidden">
      {/* Decorative ambient background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-radial from-brand-primary/10 to-transparent rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass p-8 sm:p-12 rounded-[2.5rem] border border-white/40 shadow-2xl relative w-full max-w-2xl bg-white/70 backdrop-blur-xl z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <LinkIcon className="w-6 h-6 text-brand-primary" />
            <h1 className="text-3xl sm:text-4xl font-display text-stone-800 tracking-tight">
              Link Generator
            </h1>
          </div>
          <p className="text-stone-500/90 font-serif text-lg">
            Create personalized invitation links for your guests.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-full sm:w-1/3">
              <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-3 ml-2">Prefix</label>
              <select
                className="w-full bg-white/80 px-6 py-4 rounded-full border border-stone-200/60 focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary-light/40 outline-none transition-all duration-300 appearance-none font-serif text-lg shadow-inner text-stone-700 cursor-pointer"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
              >
                {prefixes.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            
            <div className="w-full sm:w-2/3">
              <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-3 ml-2">Guest Name</label>
              <input
                type="text"
                placeholder="e.g. Sanjaya"
                className="w-full bg-white/80 px-6 py-4 rounded-full border border-stone-200/60 focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary-light/40 outline-none transition-all duration-300 font-serif text-lg shadow-inner placeholder:text-stone-300"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleGenerate}
              disabled={!guestName.trim()}
              className="w-full bg-stone-800 text-brand-white py-5 rounded-full font-sans tracking-[0.3em] font-bold text-[11px] uppercase hover:bg-stone-900 transition-all duration-300 shadow-[0_10px_20px_rgba(0,0,0,0.15)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.25)] active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate Link <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {generatedLink && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: '2rem' }}
              className="bg-brand-primary/5 border border-brand-primary/20 rounded-3xl p-6"
            >
              <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-brand-primary mb-3 ml-2">Your Unique Link</label>
              
              <div className="flex flex-col gap-4">
                <div className="w-full bg-white/90 px-6 py-4 rounded-full border border-brand-primary/20 font-mono text-sm text-stone-600 truncate overflow-x-auto shadow-inner flex-grow">
                  {generatedLink}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 mt-2">
                  <button
                    onClick={handleCopyLink}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-full font-sans tracking-[0.1em] font-bold text-xs uppercase transition-all duration-300 ${
                      copiedLink 
                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' 
                        : 'bg-white text-brand-primary border border-brand-primary/30 hover:bg-brand-primary/10'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <CheckCircle className="w-4 h-4" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Link Only
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleCopyMessage}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-full font-sans tracking-[0.1em] font-bold text-xs uppercase transition-all duration-300 ${
                      copiedMessage 
                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' 
                        : 'bg-brand-primary text-white shadow-lg shadow-brand-primary/30 hover:bg-brand-primary-deep'
                    }`}
                  >
                    {copiedMessage ? (
                      <>
                        <CheckCircle className="w-4 h-4" /> Copied!
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-4 h-4" /> Copy Full Message
                      </>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="mt-6 px-2 p-4 bg-white/60 rounded-2xl border border-brand-primary/10">
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 mb-2">Message Preview:</p>
                <div className="text-sm text-stone-600 font-serif whitespace-pre-wrap leading-relaxed">
                  {getFullMessage()}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        className="glass p-8 sm:p-12 rounded-[2.5rem] border border-white/40 shadow-2xl relative w-full max-w-2xl bg-white/70 backdrop-blur-xl z-10"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-brand-primary" />
            <h2 className="text-2xl sm:text-3xl font-display text-stone-800">RSVPs</h2>
          </div>
          <button
            onClick={loadRsvps}
            disabled={rsvpLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-brand-primary/30 text-brand-primary text-xs uppercase tracking-[0.1em] font-bold hover:bg-brand-primary/10 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${rsvpLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-2xl p-4 text-center">
            <div className="text-3xl font-display text-stone-800">{rsvps.length}</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500">Responses</div>
          </div>
          <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-2xl p-4 text-center">
            <div className="text-3xl font-display text-stone-800">{totalGuests}</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500">Total Guests</div>
          </div>
        </div>

        {rsvpError && <p className="text-red-600 text-sm mb-4">{rsvpError}</p>}

        <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
          {rsvps.length === 0 && !rsvpLoading && !rsvpError && (
            <p className="text-stone-500 font-serif text-center">No RSVPs yet.</p>
          )}
          {rsvps.map((r, i) => (
            <div key={`${r.timestamp}-${i}`} className="bg-white/80 rounded-2xl border border-stone-200/60 p-4">
              <div className="flex justify-between items-baseline gap-4">
                <span className="font-serif text-lg text-stone-800">{r.fullName}</span>
                <span className="text-sm font-bold text-brand-primary whitespace-nowrap">{r.guests} guest{r.guests === 1 ? '' : 's'}</span>
              </div>
              {r.dietaryNotes && <p className="text-sm text-stone-600 mt-1">{r.dietaryNotes}</p>}
              {r.timestamp && (
                <p className="text-[11px] text-stone-400 mt-1">{new Date(r.timestamp).toLocaleString()}</p>
              )}
            </div>
          ))}
        </div>

        {lastUpdated && (
          <p className="text-[11px] text-stone-400 text-center mt-4">
            Auto-refreshes every 30s · Last updated {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </motion.div>
    </div>
  );
};
