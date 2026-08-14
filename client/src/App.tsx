import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { PeopleExplorer } from './pages/PeopleExplorer';
import { PersonProfile } from './pages/PersonProfile';
import { CareerMatch } from './pages/CareerMatch';
import { CompaniesExplorer } from './pages/CompaniesExplorer';
import { GraphExplorer } from './pages/GraphExplorer';

export const App: React.FC = () => {
  return (
    <Router>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
        {/* Navigation Sidebar */}
        <Sidebar />
        
        {/* Scrollable Main Content Frame */}
        <main className="flex-1 overflow-y-auto bg-slate-950">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/people" element={<PeopleExplorer />} />
            <Route path="/people/:id" element={<PersonProfile />} />
            <Route path="/career-match" element={<CareerMatch />} />
            <Route path="/explore" element={<GraphExplorer />} />
            <Route path="/companies" element={<CompaniesExplorer />} />
            <Route path="*" element={
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                <h2 className="text-2xl font-bold text-white">404 - Page Not Found</h2>
                <p className="text-slate-400">The dashboard view you navigated to is currently unavailable or doesn't exist.</p>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
