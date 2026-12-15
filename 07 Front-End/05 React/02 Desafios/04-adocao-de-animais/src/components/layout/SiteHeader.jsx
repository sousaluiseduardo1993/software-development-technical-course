import Container from '../ui/Container';
import NavMenu from './NavMenu';
import { siteInfo } from '../../data/siteContent';
import './SiteHeader.css';

const SiteHeader = () => {
  return (
    <header className="site-header">
      <Container className="site-header__inner">
        <div className="brand">
          <span className="brand-name">{siteInfo.name}</span>
          <span className="brand-tagline">{siteInfo.tagline}</span>
        </div>
        <NavMenu />
      </Container>
    </header>
  );
};

export default SiteHeader;
