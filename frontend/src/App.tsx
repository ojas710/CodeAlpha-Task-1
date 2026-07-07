import { Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';
import Translator from '@/pages/Translator';
import History from '@/pages/History';
import AITools from '@/pages/AITools';
import DocumentTranslate from '@/pages/DocumentTranslate';
import ScanTranslate from '@/pages/ScanTranslate';
import Conversation from '@/pages/Conversation';
import NotFound from '@/pages/NotFound';
import { AdminLayout } from '@/components/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminTranslations from '@/pages/admin/AdminTranslations';
import AdminLogs from '@/pages/admin/AdminLogs';
import { OfflineBanner } from '@/components/layout/OfflineBanner';

export default function App() {
  return (
    <>
      <OfflineBanner />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/translate" element={<Translator />} />
        <Route path="/history" element={<History />} />
        <Route path="/ai-tools" element={<AITools />} />
        <Route path="/documents" element={<DocumentTranslate />} />
        <Route path="/scan" element={<ScanTranslate />} />
        <Route path="/conversation" element={<Conversation />} />

        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/translations" element={<AdminTranslations />} />
          <Route path="/admin/logs" element={<AdminLogs />} />
        </Route>

        {/* Any legacy links to the old auth pages now land on the dashboard */}
        <Route path="/login" element={<Dashboard />} />
        <Route path="/signup" element={<Dashboard />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
