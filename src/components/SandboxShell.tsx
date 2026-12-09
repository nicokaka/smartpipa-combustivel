import React from 'react';

interface SandboxShellProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  children: React.ReactNode;
}

export const SandboxShell: React.FC<SandboxShellProps> = ({
  theme,
  onToggleTheme,
  children,
}) => {
  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-[var(--surface-container-lowest)] dark:bg-slate-900 border-r border-outline-variant/60 dark:border-slate-800 px-4 py-5">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-extrabold text-sm tracking-tight">
              SP
            </div>
            <div>
              <p className="font-bold text-sm text-on-surface leading-tight">SmartPipa</p>
              <p className="text-[11px] font-medium text-on-surface-variant">Módulo Combustível</p>
            </div>
          </div>

          <nav className="space-y-1" aria-label="Menu do módulo">
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-primary/10 text-primary font-semibold text-sm">
              <span className="material-symbols-outlined" aria-hidden="true">local_gas_station</span>
              <span>Combustível</span>
            </div>
            <div className="px-3 py-2.5 rounded-xl text-on-surface-variant/60 text-xs font-medium flex items-center justify-between">
              <span>Dados de produção</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-container">
                Isolado
              </span>
            </div>
          </nav>
        </div>

        <div className="space-y-3 border-t border-outline-variant/50 dark:border-slate-800 pt-4">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
              {theme === 'dark' ? 'Tema Claro' : 'Tema Escuro'}
            </span>
          </button>
          <p className="px-3 text-[11px] text-on-surface-variant leading-relaxed">
            Sandbox local com dados mockados em navegador (<code className="font-mono">localStorage</code>).
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/60 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-extrabold text-xs shrink-0">
              SP
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-on-surface truncate">
                Controle de Combustível &amp; Rendimento
              </h1>
              <p className="text-[11px] text-on-surface-variant truncate">
                Ambiente Sandbox • Contrato desacoplado do Core
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-surface-container text-on-surface-variant border border-outline-variant/50">
              Modo Mock Local
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl border border-outline-variant/70 flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
