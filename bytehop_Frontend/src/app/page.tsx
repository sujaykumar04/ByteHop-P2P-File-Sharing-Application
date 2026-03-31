'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FileUpload from './components/FileUpload';
import FileDownload from './components/FileDownload';
import ThemeToggle from './components/ThemeToggle';

type Tab = 'send' | 'receive';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('send');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
        className="text-center mb-12 relative w-full max-w-lg"
      >
        <div className="absolute right-0 top-0">
          <ThemeToggle />
        </div>

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-6xl mb-4 inline-block"
        >
          🚀
        </motion.div>

        <motion.h1
          className="text-5xl font-bold mb-2 shimmer-text"
          style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          ByteHop
        </motion.h1>

        <motion.p
          className="text-sm tracking-widest uppercase"
          style={{
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.3em',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          P2P · Peer to Peer · File Sharing
        </motion.p>

        <motion.div
          className="mt-4 mx-auto h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(59,130,246,0.6), rgba(139,92,246,0.4), transparent)',
            maxWidth: '200px',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        />
      </motion.header>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
        className="glass-card w-full max-w-md"
        style={{ padding: '0' }}
      >
        {/* Tab bar — indicator rendered ONCE outside buttons to prevent flicker */}
        <div
          className="relative flex p-2 gap-2"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.06)',
            borderRadius: '24px 24px 0 0',
          }}
        >
          {/* Sliding indicator — single element, moves via spring */}
          <motion.div
            className="absolute top-2 bottom-2 rounded-xl pointer-events-none"
            style={{
              background:
                'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.08))',
              border: '1px solid rgba(59,130,246,0.25)',
              zIndex: 0,
              width: 'calc(50% - 10px)',
            }}
            animate={{ x: activeTab === 'send' ? 0 : 'calc(100% + 8px)' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          />

          {/* Tab buttons — plain, no transforms */}
          {([
            { key: 'send',    label: 'Send File',    emoji: '🚀' },
            { key: 'receive', label: 'Receive File', emoji: '📡' },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="relative z-10 flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-medium transition-colors duration-200"
              style={{
                fontFamily: 'var(--font-display)',
                color: activeTab === tab.key ? '#60a5fa' : 'var(--text-secondary)',
                background: 'transparent',
                border: 'none',
                outline: 'none',
              }}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-7">
          <AnimatePresence mode="wait">
            {activeTab === 'send' ? (
              <motion.div
                key="send"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <FileUpload />
              </motion.div>
            ) : (
              <motion.div
                key="receive"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <FileDownload />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex gap-6 mt-10 flex-wrap justify-center"
      >
        {[
          { icon: '⚡', label: 'Instant transfer' },
          { icon: '🔒', label: 'No tracking' },
          { icon: '🌍', label: 'Any device' },
          { icon: '💾', label: 'Up to 100MB' },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 + i * 0.1 }}
            className="flex items-center gap-2 text-xs"
            style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-8 text-center"
      >
        <p
          className="text-xs"
          style={{
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            opacity: 0.5,
          }}
        >
          ByteHop © {new Date().getFullYear()} · Built with ❤️ by Sujay Kumar
        </p>
      </motion.footer>
    </div>
  );
}