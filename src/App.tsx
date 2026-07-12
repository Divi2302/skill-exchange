import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { DiscoveryFeed } from './components/DiscoveryFeed';
import { CreateSessionForm } from './components/CreateSessionForm';
import { UserProfileForm } from './components/UserProfileForm';
import { CommunityHub } from './components/CommunityHub';
import { ToastContainer } from './components/ToastContainer';

function MainLayout() {
  const [activeTab, setActiveTab] = useState<'explore' | 'create' | 'profile' | 'hub'>('explore');

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 flex flex-col font-sans transition-colors duration-300">
      {/* Navigation Header */}
      <Header currentTab={activeTab} setTab={setActiveTab} />
      
      {/* Main Views Container */}
      <main className="flex-1 pb-16">
        {activeTab === 'explore' && <DiscoveryFeed />}
        {activeTab === 'create' && <CreateSessionForm setTab={setActiveTab} />}
        {activeTab === 'hub' && <CommunityHub />}
        {activeTab === 'profile' && <UserProfileForm />}
      </main>

      {/* High contrast Toast Notifications */}
      <ToastContainer />

      {/* Localized Footer */}
      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400 dark:border-gray-800 bg-white dark:bg-gray-950">
        <div className="mx-auto max-w-7xl px-4">
          <p>© 2026 Hunar Exchange Platform. Built for inclusive digital communities across India.</p>
          <p className="mt-1 text-[10px] text-gray-400">Optimized for low-bandwidth environments & entry-level Android devices.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
