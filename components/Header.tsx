'use client';

import { useState, useEffect } from 'react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  botUsername: string;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  return (
    <header className="space-y-4">
      <div className="border-b border-[var(--border-color)] pb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 px-3 py-1 rounded-full text-xs font-semibold uppercase font-mono">
              Laboratorio de Automatizaciones n8n
            </span>

            <button
              onClick={toggleTheme}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Cambiar tema"
            >
              {isDarkMode ? '🎨 Modo Crema' : '🌙 Modo Oscuro'}
            </button>
          </div>

          <h1 className="text-3xl font-extrabold mt-2">
            Simulador de Negocio <span className="text-[var(--accent)]">E2E</span>
          </h1>
        </div>

        {/* Pestañas del sistema */}
        <div className="flex flex-wrap gap-2 bg-[var(--bg-card)] p-1.5 rounded-xl border border-[var(--border-color)] shadow-sm">
          <button
            onClick={() => setActiveTab('ecommerce')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'ecommerce'
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            🛒 E-Commerce
          </button>
          <button
            onClick={() => setActiveTab('support')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'support'
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            👩‍💼 Atención / Soporte / Turnos
          </button>
          <button
            onClick={() => setActiveTab('operations')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'operations'
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            📊 Gestión & Operaciones
          </button>
        </div>
      </div>
    </header>
  );
}