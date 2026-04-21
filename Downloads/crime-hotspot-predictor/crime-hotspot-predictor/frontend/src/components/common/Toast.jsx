// components/common/Toast.jsx — Re-exports react-hot-toast Toaster with dark theme
import React from 'react';
import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        style: {
          background: '#0a1628',
          color: '#e2e8f0',
          border: '1px solid rgba(80,150,255,0.15)',
          borderRadius: 10,
          fontFamily: "'Outfit', sans-serif",
          fontSize: 13,
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#0a1628' } },
        error:   { iconTheme: { primary: '#ef4444', secondary: '#0a1628' } },
        loading: { iconTheme: { primary: '#3b82f6', secondary: '#0a1628' } },
      }}
    />
  );
}
