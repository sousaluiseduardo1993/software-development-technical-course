import { AboutSection } from '../sections/AboutSection';
import { ContactSection } from '../sections/ContactSection';
import { CoursesSection } from '../sections/CoursesSection';
import { EducationSection } from '../sections/EducationSection';
import { HeroSection } from '../sections/HeroSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { TechStackSection } from '../sections/TechStackSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <TechStackSection />
      <EducationSection />
      <CoursesSection />
      <ProjectsSection />
      <ContactSection />
    </>
  );
}
