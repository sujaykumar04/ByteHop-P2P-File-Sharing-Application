'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiArrowDownTray, HiSignal } from 'react-icons/hi2';
import axios from 'axios';

type DownloadState = 'idle' | 'connecting' | 'downloading' | 'success' | 'error';

export default function FileDownload() {
  const [code, setCode] = useState('');
  const [state, setState] = useState<DownloadState>('idle');
  const [error, setError] = useState('');
  const [downloadedFile, setDownloadedFile] = useState('');

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    const port = parseInt(code.trim(), 10);

    if (isNaN(port) || port < 49152 || port > 65535) {
      setError('Invalid code. Enter the 5-digit code from the sender.');
      return;
    }

    setError('');
    setState('connecting');
    await new Promise(r => setTimeout(r, 800));
    setState('downloading');

    try {
      const response = await axios.get(`/api/download/${port}`, {
        responseType: 'blob',
      });

      let filename = 'downloaded-file';
      const disposition = response.headers['content-disposition'];
      if (disposition) {
        const match = disposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setDownloadedFile(filename);
      setState('success');

      setTimeout(() => {
        setState('idle');
        setCode('');
        setDownloadedFile('');
      }, 5000);

    } catch (err: any) {
      const msg = err?.response?.data?.message || 'File not found. Check the code or try again.';
      setError(msg);
      setState('idle');
    }
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">

        {/* ── Idle / form ──────────────────────────── */}
        {(state === 'idle' || state === 'error') && (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            onSubmit={handleDownload}
            className="space-y-5"
          >
            {/* Signal icon — centered */}
            <div className="flex justify-center">
              <motion.div
                className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.1))',
                  border: '1px solid rgba(139,92,246,0.3)',
                }}
              >
                <HiSignal className="w-10 h-10 text-nebula-400" />
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-2xl border border-nebula-400/30"
                    animate={{ scale: [1, 1.6 + i * 0.3], opacity: [0.5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }}
                  />
                ))}
              </motion.div>
            </div>

            {/* Label — centered */}
            <div className="text-center">
              <p
                className="text-sm font-medium mb-1"
                style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}
              >
                Enter Invite Code
              </p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                The 5-digit code from your sender
              </p>
            </div>

            {/* Input — full width, centered text */}
            <div className="relative w-full">
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 5));
                  setError('');
                }}
                placeholder="_ _ _ _ _"
                className="space-input text-center w-full"
                maxLength={5}
                autoComplete="off"
              />
              {code.length === 5 && (
                <motion.div
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    boxShadow: '0 0 0 2px rgba(59,130,246,0.4), 0 0 20px rgba(59,130,246,0.15)',
                  }}
                />
              )}
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-sm"
                  style={{
                    color: '#f87171',
                    fontFamily: 'var(--font-mono)',
                    padding: '10px',
                    background: 'rgba(239,68,68,0.08)',
                    borderRadius: '10px',
                    border: '1px solid rgba(239,68,68,0.2)',
                  }}
                >
                  ⚠ {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Download button */}
            <motion.button
              type="submit"
              disabled={code.length < 4}
              className="glow-btn underlight-btn w-full py-4 rounded-2xl font-semibold text-white"
              style={{
                background: code.length >= 4
                  ? 'linear-gradient(135deg, #7c3aed, #2563eb)'
                  : 'rgba(255,255,255,0.06)',
                border: code.length >= 4 ? 'none' : '1px solid rgba(255,255,255,0.1)',
                color: code.length >= 4 ? 'white' : 'var(--text-secondary)',
                fontFamily: 'var(--font-display)',
                fontSize: '1.05rem',
                letterSpacing: '0.05em',
                cursor: code.length < 4 ? 'not-allowed' : 'pointer',
              }}
              whileHover={code.length >= 4 ? { scale: 1.02 } : {}}
              whileTap={code.length >= 4 ? { scale: 0.98 } : {}}
            >
              <span className="flex items-center justify-center gap-2">
                <HiArrowDownTray className="w-5 h-5" />
                Receive File
              </span>
            </motion.button>
          </motion.form>
        )}

        {/* ── Connecting ───────────────────────────── */}
        {state === 'connecting' && (
          <motion.div
            key="connecting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 py-8"
          >
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 rounded-full border-2 border-transparent"
                style={{ borderTopColor: '#8b5cf6', borderRightColor: '#3b82f6' }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-2xl">📡</span>
            </div>
            <div className="text-center">
              <p
                className="font-medium mb-1"
                style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}
              >
                Establishing connection...
              </p>
              <p
                className="text-sm font-mono"
                style={{ color: 'var(--text-secondary)' }}
              >
                Port {code}
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Downloading ──────────────────────────── */}
        {state === 'downloading' && (
          <motion.div
            key="downloading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 py-8"
          >
            <div
              className="relative w-full h-24 overflow-hidden rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.15)' }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute h-0.5 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, transparent, #60a5fa, #a78bfa, transparent)',
                    top: `${30 + i * 20}%`,
                    width: '40%',
                  }}
                  initial={{ x: '-50%', opacity: 0 }}
                  animate={{ x: '150%', opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
                />
              ))}
              <span className="relative z-10 text-3xl">⬇️</span>
            </div>

            <div className="progress-bar w-full rounded-full" />

            <p
              className="text-sm"
              style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}
            >
              Receiving transmission...
            </p>
          </motion.div>
        )}

        {/* ── Success ──────────────────────────────── */}
        {state === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="flex flex-col items-center gap-5 py-8"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
              className="text-6xl"
            >
              🎉
            </motion.div>

            <div className="text-center">
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-bold mb-2"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
              >
                Transmission complete!
              </motion.h3>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {downloadedFile} has landed
              </motion.p>
            </div>

            <motion.div
              className="w-full h-px rounded-full"
              style={{ background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #22c55e)' }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xs"
              style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}
            >
              Check your downloads folder
            </motion.p>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}