import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/common/ToastContainer';
import { OverviewPage } from './pages/OverviewPage';
import { LearnPage } from './pages/LearnPage';
import { MarketExplorerPage } from './pages/MarketExplorerPage';
import { AIAnalystPage } from './pages/AIAnalystPage';
import { NewsPage } from './pages/NewsPage';
import { ScreenerPage } from './pages/ScreenerPage';
import { PaperTradingPage } from './pages/PaperTradingPage';
import { WatchlistPage } from './pages/WatchlistPage';

const ActiveView: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'overview':
      return <OverviewPage />;
    case 'learn':
      return <LearnPage />;
    case 'explorer':
      return <MarketExplorerPage />;
    case 'analyst':
      return <AIAnalystPage />;
    case 'news':
      return <NewsPage />;
    case 'screener':
      return <ScreenerPage />;
    case 'paper-trading':
      return <PaperTradingPage />;
    case 'watchlist':
      return <WatchlistPage />;
    default:
      return <OverviewPage />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
