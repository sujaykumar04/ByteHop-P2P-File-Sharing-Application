'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { HiCloudArrowUp, HiDocumentText, HiXMark } from 'react-icons/hi2';
import axios from 'axios';
import InviteCode from './InviteCode';

interface FileMetadata {
  port: number;
  originalFilename: string;
  fileSizeBytes: number;
  fileSizeReadable: string;
  contentType: string;
}

const MAX_SIZE = 100 * 1024 * 1024; // 100MB

type UploadState = 'idle' | 'selected' | 'uploading' | 'launching' | 'success' | 'error';

export default function FileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<UploadState>('idle');
  const [metadata, setMetadata] = useState<FileMetadata | null>(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((accepted: File[], rejected: any[]) => {
    if (rejected.length > 0) {
      setError('File too large. Maximum size is 100MB.');
      return;
    }
    if (accepted.length > 0) {
      setFile(accepted[0]);
      setState('selected');
      setError('');
      setMetadata(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: MAX_SIZE,
  });

  const handleUpload = async () => {
    if (!file) return;
    setState('uploading');
    setProgress(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) {
            setProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      });

      if (response.data.success) {
        setState('launching');

        // Rocket launch animation — 2.5s
        setTimeout(() => {
          setMetadata(response.data.data);
          setState('success');
        }, 2500);
      } else {
        setError(response.data.message || 'Upload failed.');
        setState('selected');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Upload failed. Is the server running?';
      setError(msg);
      setState('selected');
    }
  };

  const reset = () => {
    setFile(null);
    setState('idle');
    setMetadata(null);
    setError('');
    setProgress(0);
  };

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <AnimatePresence mode="wait">
        {state !== 'success' && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div
              {...getRootProps()}
              className={`drag-zone rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
                isDragActive ? 'dragging' : ''
              } ${state === 'uploading' || state === 'launching' ? 'pointer-events-none' : ''}`}
              style={{ minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <input {...getInputProps()} />

              <AnimatePresence mode="wait">
                {/* Idle state */}
                {state === 'idle' && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <motion.div
                      animate={{ y: isDragActive ? -10 : [0, -8, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative"
                    >
                      <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.1))',
                          border: '1px solid rgba(59,130,246,0.3)',
                          boxShadow: isDragActive ? '0 0 40px rgba(59,130,246,0.5)' : '0 0 20px rgba(59,130,246,0.2)',
                        }}>
                        <HiCloudArrowUp className="w-10 h-10 text-electric-400" />
                      </div>
                      {/* Orbit ring */}
                      {isDragActive && (
                        <motion.div
                          className="absolute inset-0 rounded-full border border-electric-400/40"
                          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          style={{ margin: '-10px' }}
                        />
                      )}
                    </motion.div>

                    <div>
                      <p className="text-lg font-medium mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                        {isDragActive ? 'Release to launch' : 'Drop file here'}
                      </p>
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        or <span className="text-electric-400 underline">browse files</span> · Max 100MB
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* File selected */}
                {state === 'selected' && (
                  <motion.div
                    key="selected"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4 w-full"
                  >
                    <div className="flex items-center gap-3 p-4 rounded-xl w-full max-w-sm"
                      style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
                      <HiDocumentText className="w-8 h-8 text-electric-400 flex-shrink-0" />
                      <div className="text-left flex-1 min-w-0">
                        <p className="font-medium truncate text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                          {file?.name}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {file ? (file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / (1024 * 1024)).toFixed(1)} MB`) : ''}
                        </p>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); reset(); }}
                        className="p-1 rounded-lg hover:bg-red-500/20 transition-colors">
                        <HiXMark className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Click to change file</p>
                  </motion.div>
                )}

                {/* Uploading */}
                {state === 'uploading' && (
                  <motion.div
                    key="uploading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-5 w-full"
                  >
                    <div className="relative w-16 h-16">
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-electric-500/30"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                        style={{ borderTopColor: '#3b82f6' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-mono text-electric-400">{progress}%</span>
                      </div>
                    </div>
                    <div className="w-full max-w-xs">
                      <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(59,130,246,0.15)' }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }}
                          initial={{ width: '0%' }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <p className="text-center text-sm mt-3" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                        Preparing for launch...
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Rocket launching */}
                {state === 'launching' && (
                  <motion.div
                    key="launching"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-4 relative"
                    style={{ minHeight: '140px' }}
                  >
                    {/* Smoke particles */}
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute rounded-full"
                        style={{
                          width: 8 + i * 4,
                          height: 8 + i * 4,
                          bottom: 20,
                          left: '50%',
                          background: `rgba(${150 + i * 10},${150 + i * 10},${170 + i * 10},0.4)`,
                          marginLeft: -(4 + i * 2),
                        }}
                        initial={{ scale: 0, opacity: 0, x: 0 }}
                        animate={{
                          scale: [0, 1, 2],
                          opacity: [0, 0.6, 0],
                          x: (i % 2 === 0 ? -1 : 1) * (i * 8),
                          y: [0, 20 + i * 5],
                        }}
                        transition={{ delay: i * 0.1, duration: 1.5, ease: 'easeOut' }}
                      />
                    ))}

                    {/* Rocket */}
                    <motion.div
                      style={{ fontSize: 56, position: 'absolute', bottom: 30 }}
                      initial={{ y: 0, scale: 1, rotate: 0 }}
                      animate={{
                        y: [-5, -300],
                        scale: [1, 0.8, 0.3],
                        rotate: [0, -3, 3, 0],
                        opacity: [1, 1, 0],
                      }}
                      transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
                    >
                      🚀
                    </motion.div>

                    {/* Exhaust flame */}
                    <motion.div
                      style={{ fontSize: 24, position: 'absolute', bottom: 10 }}
                      initial={{ opacity: 1, scaleY: 1 }}
                      animate={{
                        opacity: [1, 0.8, 0],
                        scaleY: [1, 1.4, 0],
                        y: [0, 20],
                      }}
                      transition={{ duration: 1.5 }}
                    >
                      🔥
                    </motion.div>

                    <p className="absolute bottom-0 text-sm"
                      style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      Launching into orbit...
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-xl text-sm text-center"
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#f87171',
              fontFamily: 'var(--font-mono)',
            }}
          >
            ⚠ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload button */}
      <AnimatePresence>
        {state === 'selected' && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={handleUpload}
            className="glow-btn underlight-btn w-full py-4 rounded-2xl font-semibold text-white relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              fontFamily: 'var(--font-display)',
              fontSize: '1.05rem',
              letterSpacing: '0.05em',
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              🚀 <span>Launch File</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Success — Invite Code */}
      <AnimatePresence>
        {state === 'success' && metadata && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            <InviteCode metadata={metadata} onReset={reset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
