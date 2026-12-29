// Which address opens which page.

import { Routes, Route, Navigate } from 'react-router';
import { useHisaab } from './HisaabContext.jsx';
import HomePage from './pages/HomePage.jsx';
import ConfirmPage from './pages/ConfirmPage.jsx';
import MistakesPage from './pages/MistakesPage.jsx';
import LabourersPage from './pages/LabourersPage.jsx';
import NewLabourerPage from './pages/NewLabourerPage.jsx';
import PersonPage from './pages/PersonPage.jsx';
import RemovePage from './pages/RemovePage.jsx';
import RemoveEntryPage from './pages/RemoveEntryPage.jsx';
import EntryPage from './pages/EntryPage.jsx';
import SpeakPage from './pages/SpeakPage.jsx';
import LoadingPage from './pages/LoadingPage.jsx';

export default function App() {
  const { hisaab } = useHisaab();
  if (!hisaab) return <LoadingPage />;
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/confirm/:number" element={<ConfirmPage />} />
      <Route path="/mistakes" element={<MistakesPage />} />
      <Route path="/labourers" element={<LabourersPage />} />
      <Route path="/labourers/:name" element={<PersonPage />} />
      <Route path="/labourers/:name/remove" element={<RemovePage />} />
      <Route path="/new-labourer" element={<NewLabourerPage />} />
      <Route path="/new-entry" element={<EntryPage />} />
      <Route path="/entries/:id" element={<EntryPage />} />
      <Route path="/entries/:id/remove" element={<RemoveEntryPage />} />
      <Route path="/speak" element={<SpeakPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
