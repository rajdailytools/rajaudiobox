import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AUDIO_TOOLS } from './data/tools';
import { ThemeProvider } from './hooks/useTheme';
import { MainLayout } from './layouts/MainLayout';
import { AboutPage } from './pages/AboutPage';
import { AllToolsPage } from './pages/AllToolsPage';
import { ContactPage } from './pages/ContactPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { ToolRoutePage } from './pages/ToolRoutePage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/all-tools" element={<AllToolsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />

            {/* Explicit routes for all 18 audio tools */}
            {AUDIO_TOOLS.map((tool) => (
              <Route
                key={tool.slug}
                path={tool.path}
                element={<ToolRoutePage slug={tool.slug} />}
              />
            ))}

            {/* Catch-all 404 route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
