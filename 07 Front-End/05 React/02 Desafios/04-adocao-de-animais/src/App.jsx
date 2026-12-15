import './App.css';
import SiteHeader from './components/layout/SiteHeader';
import HeroSection from './components/sections/HeroSection';
import AboutSection from './components/sections/AboutSection';
import DogsSection from './components/sections/DogsSection';
import BenefitsSection from './components/sections/BenefitsSection';
import Footer from './components/layout/Footer';

function App() {
  return (
    <div className="app">
      <SiteHeader />
      <main>
        <HeroSection />
        <AboutSection />
        <DogsSection />
        <BenefitsSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
