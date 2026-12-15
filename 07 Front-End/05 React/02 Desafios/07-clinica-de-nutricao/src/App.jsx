import { Box, Toolbar } from '@mui/material';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import ServicesSection from './sections/ServicesSection';
import ProfessionalsSection from './sections/ProfessionalsSection';
import TestimonialsSection from './sections/TestimonialsSection';
import ContactSection from './sections/ContactSection';

function App() {
  return (
    <Box>
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo principal
      </a>
      <SiteHeader />
      <Toolbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ProfessionalsSection />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </Box>
  );
}

export default App;
