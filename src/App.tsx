import { useEffect, useState } from 'react';
import { SandboxShell } from './components/SandboxShell';
import { fuelMockRepository } from './mocks/fuelMockRepository';
import { FuelModulePage } from './modules/fuel/FuelModulePage';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('smartpipa_fuel_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem('smartpipa_fuel_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  return (
    <SandboxShell
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
    >
      <FuelModulePage repository={fuelMockRepository} />
    </SandboxShell>
  );
}

export default App;
