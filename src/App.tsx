import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { CertificationsSection } from '@/components/sections/CertificationsSection';
import { ProfileSection } from '@/components/sections/ProfileSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { AIChatModal } from '@/components/sections/AIChatModal';
import { Footer } from '@/components/layout/Footer';
import { Project } from '@/data/portfolioData';
import { ThemeProvider } from '@/components/theme-provider';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { CustomCursor } from '@/components/ui/custom-cursor';

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInitialQuery, setChatInitialQuery] = useState<string | undefined>();
  const [showAdmin, setShowAdmin] = useState(false);

  const handleOpenChat = (query?: string) => {
    setChatInitialQuery(query);
    setIsChatOpen(true);
  };

  const handleCloseChat = () => {
    setIsChatOpen(false);
    setChatInitialQuery(undefined);
  };

  const handleOpenAdmin = () => {
    setShowAdmin(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAskAIAboutProject = (project: Project, customPrompt?: string) => {
    handleOpenChat(
      customPrompt ||
        `Can you explain what ${project.title} solves, how the overall architecture flows, and what makes it useful?`
    );
  };

  const handleExploreProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-muted selection:text-foreground">
        {showAdmin ? (
          <AdminDashboard onClose={() => setShowAdmin(false)} />
        ) : (
          <>
            <CustomCursor />
            <Navbar 
              onOpenChat={() => handleOpenChat()} 
              onOpenAdmin={handleOpenAdmin} 
            />

            <main className="flex-1">
              <HeroSection
                onOpenChat={() => handleOpenChat()}
                onExploreProjects={handleExploreProjects}
              />
              <SkillsSection />
              <ProjectsSection onAskAI={handleAskAIAboutProject} />
              <CertificationsSection />
              <ProfileSection />
              <ContactSection />
            </main>

            <Footer />
          </>
        )}

        <AIChatModal
          isOpen={isChatOpen}
          onClose={handleCloseChat}
          initialQuery={chatInitialQuery}
        />
        <Analytics />
      </div>
    </ThemeProvider>
  );
}
