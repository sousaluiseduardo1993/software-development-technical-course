import { useState } from 'react';
import './NavMenu.css';

const links = [
  { href: '#home', label: 'Início' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#caes', label: 'Cães' },
  { href: '#beneficios', label: 'Benefícios' },
  { href: '#contato', label: 'Contato' },
];

const NavMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen((open) => !open);
  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="nav-menu" aria-label="Principal">
      <button
        className="nav-menu__toggle"
        type="button"
        onClick={toggleMenu}
        aria-label="Abrir menu"
        aria-expanded={isOpen}
        aria-controls="nav-menu-list"
      >
        <span className="nav-menu__toggle-line" />
        <span className="nav-menu__toggle-line" />
        <span className="nav-menu__toggle-line" />
      </button>
      <ul id="nav-menu-list" className={`nav-menu__list ${isOpen ? 'is-open' : ''}`}>
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default NavMenu;
