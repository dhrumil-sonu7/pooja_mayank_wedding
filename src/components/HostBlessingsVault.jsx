import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Mic, PenLine, RefreshCw, Sparkles, Video } from 'lucide-react';
import { fetchCollectedBlessings } from '../data/blessingsConfig';
import { GoldDivider } from './MandalaDecor';

export default function HostBlessingsVault() {
  const [blessings, setBlessings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchCollectedBlessings();
      setBlessings(list);
    } catch (err) {
      setError(err?.message || 'Failed to load collected blessings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = filter === 'all' ? blessings : blessings.filter((b) => b.type === filter);

  return (
    <div className="min-h-dvh bg-royal-palace px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-3xl bg-[#FFFDF8]/95 royal-card-shadow border border-[#C89B3C]/65 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7322] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Host Blessings Vault</span>
              </p>
              <h1 className="font-script text-4xl sm:text-5xl text-[#4A0D18] mt-1">
                Collected Wishes for Pooja &amp; Mayank
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={load}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[#C89B3C] bg-[#FAF2E2] px-3.5 py-2 text-xs font-semibold text-[#4A0D18] hover:bg-[#F3E4CA]"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <a
                href="/?code=dhrumil"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-[#5C1020] px-3.5 py-2 text-xs font-semibold text-[#FAF4E8] hover:bg-[#7A162A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Invite</span>
              </a>
            </div>
          </div>

          <GoldDivider className="my-5" />

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'all', label: `All (${blessings.length})` },
              { id: 'audio', label: `Voice (${blessings.filter((b) => b.type === 'audio').length})` },
              { id: 'video', label: `Video (${blessings.filter((b) => b.type === 'video').length})` },
              { id: 'text', label: `Typed (${blessings.filter((b) => b.type === 'text').length})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                  filter === pill.id
                    ? 'bg-[#5C1020] text-[#FAF4E8] border-[#5C1020]'
                    : 'bg-[#FAF2E2] text-[#4A0D18] border-[#C89B3C]/55 hover:border-[#C89B3C]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-[#694348]">Loading blessings...</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C89B3C]/60 bg-[#FAF2E2]/60 py-12 text-center">
              <p className="font-serif-royal text-xl font-semibold text-[#4A0D18]">
                No blessings collected yet
              </p>
              <p className="mt-1 text-sm text-[#694348]">
                Submissions from guests (voice notes, videos, and typed wishes) appear here and are stored in{' '}
                <code className="rounded bg-[#5C1020]/10 px-1.5 py-0.5 text-[#5C1020]">
                  collected-blessings/
                </code>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#C89B3C]/45 bg-[#FAF2E2]/70 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#5C1020] text-[#F4D88A]">
                        {item.type === 'audio' ? (
                          <Mic className="w-4 h-4" />
                        ) : item.type === 'video' ? (
                          <Video className="w-4 h-4" />
                        ) : (
                          <PenLine className="w-4 h-4" />
                        )}
                      </span>
                      <div>
                        <h2 className="font-serif-royal text-xl font-bold text-[#2B1116]">
                          {item.guestName}
                        </h2>
                        <p className="text-xs text-[#694348]">
                          Code: <span className="font-semibold">{item.guestCode}</span> ·{' '}
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {item.mediaUrl && (
                      <a
                        href={item.mediaUrl}
                        download={item.mediaFile || true}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#C89B3C] bg-[#FFFDF8] px-3 py-1.5 text-xs font-semibold text-[#4A0D18] hover:bg-[#FAF2E2]"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>

                  {item.message && (
                    <p className="font-serif-royal italic text-lg text-[#321016] bg-[#FFFDF8]/85 rounded-xl px-4 py-3 border border-[#C89B3C]/25">
                      “{item.message}”
                    </p>
                  )}

                  {item.type === 'audio' && item.mediaUrl && (
                    <audio controls src={item.mediaUrl} className="w-full" />
                  )}

                  {item.type === 'video' && item.mediaUrl && (
                    <video
                      controls
                      playsInline
                      src={item.mediaUrl}
                      className="w-full max-w-md rounded-xl border border-[#C89B3C]/50 bg-black"
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
