import { Grid } from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import SpaIcon from '@mui/icons-material/Spa';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import EnergySavingsLeafIcon from '@mui/icons-material/EnergySavingsLeaf';
import Section from '../components/Section';
import SectionHeader from '../components/SectionHeader';
import InfoCard from '../components/InfoCard';
import { clinic } from '../data/clinic';

const serviceIconByKey = {
  assessment: MedicalServicesIcon,
  'metabolic-health': MonitorHeartIcon,
  sports: FitnessCenterIcon,
  'women-health': SpaIcon,
  'clinical-care': LocalHospitalIcon,
  'plant-based': EnergySavingsLeafIcon,
};

const getServiceIcon = (iconKey) => {
  const IconComponent = serviceIconByKey[iconKey] ?? MedicalServicesIcon;
  return <IconComponent />;
};

const ServicesSection = () => {
  return (
    <Section id="servicos" labelledBy="servicos-heading">
      <SectionHeader
        id="servicos-heading"
        align="center"
        eyebrow={clinic.services.eyebrow}
        title={clinic.services.title}
        subtitle={clinic.services.subtitle}
      />
      <Grid container spacing={{ xs: 2, md: 3 }} alignItems="stretch" className="section-grid">
        {clinic.services.items.map((service) => (
          <Grid key={service.title} item xs={12} md={6} lg={4}>
            <InfoCard
              icon={getServiceIcon(service.icon)}
              title={service.title}
              description={service.description}
              chips={service.chips}
            />
          </Grid>
        ))}
      </Grid>
    </Section>
  );
};

export default ServicesSection;
