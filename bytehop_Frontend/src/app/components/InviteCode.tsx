'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiClipboardDocument, HiClipboardDocumentCheck, HiArrowPath } from 'react-icons/hi2';

interface FileMetadata {
  port: number;
  originalFilename: string;
  fileSizeBytes: number;
  fileSizeReadable: string;
  contentType: string;
}

interface Props {
  metadata: FileMetadata;
  onReset: () => void;
}

export default function InviteCode({ metadata, onReset }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(String(metadata.port));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Success header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
          className="text-5xl mb-3"
        >
          ✅
        </motion.div>
        <h3 className="text-xl font-bold mb-1"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
          File is in orbit!
        </h3>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Share this code with your receiver
        </p>
      </motion.div>

      {/* File info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-3 p-3 rounded-xl"
        style={{
          background: 'rgba(59,130,246,0.06)',
          border: '1px solid rgba(59,130,246,0.15)',
        }}
      >
        <span className="text-2xl">📄</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            {metadata.originalFilename}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {metadata.fileSizeReadable} · {metadata.contentType}
          </p>
        </div>
      </motion.div>

      {/* Invite code */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(37,99,235,0.15), rgba(124,58,237,0.1))',
          border: '1px solid rgba(59,130,246,0.3)',
          padding: '24px',
        }}
      >
        {/* Pulsing border glow */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{
            boxShadow: [
              '0 0 20px rgba(59,130,246,0.2)',
              '0 0 60px rgba(59,130,246,0.5)',
              '0 0 20px rgba(59,130,246,0.2)',
            ],
          }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />

        <p className="text-xs mb-3 text-center tracking-widest uppercase"
          style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
          — Invite Code —
        </p>

        {/* The code */}
        <div className="flex items-center justify-between gap-3">
          <motion.span
            className="invite-code flex-1 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {String(metadata.port).split('').map((digit, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.07 }}
              >
                {digit}
              </motion.span>
            ))}
          </motion.span>

          <motion.button
            onClick={copy}
            className="glow-btn underlight-btn p-3 rounded-xl flex-shrink-0 transition-all"
            style={{
              background: copied
                ? 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.1))'
                : 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.1))',
              border: `1px solid ${copied ? 'rgba(34,197,94,0.4)' : 'rgba(59,130,246,0.3)'}`,
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.div key="check" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}>
                  <HiClipboardDocumentCheck className="w-5 h-5 text-green-400" />
                </motion.div>
              ) : (
                <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <HiClipboardDocument className="w-5 h-5 text-electric-400" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        <AnimatePresence>
          {copied && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center text-xs mt-3"
              style={{ color: '#4ade80', fontFamily: 'var(--font-mono)' }}
            >
              ✓ Copied to clipboard
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Timer hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center text-xs"
        style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}
      >
        ⏱ Code expires in 30 minutes
      </motion.p>

      {/* Reset button */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        onClick={onReset}
        className="w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'var(--text-secondary)',
          fontFamily: 'var(--font-body)',
        }}
        whileHover={{
          background: 'rgba(59,130,246,0.08)',
          borderColor: 'rgba(59,130,246,0.2)',
          color: '#60a5fa',
        }}
      >
        <HiArrowPath className="w-4 h-4" />
        Share another file
      </motion.button>
    </div>
  );
}
