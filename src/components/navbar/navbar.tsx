import { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import MobileMenu from '../common/MobileMenu/MobileMenu';

interface Props {
  /** Relative path to the site root; empty on the home page */
  root?: string;
}

function NavBar({ root = '' }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let prevScrollPos = window.scrollY;
    const handleScroll = () => {
      const currentScrollPos = window.scrollY;
      setVisible(prevScrollPos > currentScrollPos || currentScrollPos < 10);
      prevScrollPos = currentScrollPos;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Experience', href: `${root}#experience` },
    { label: 'Projects', href: `${root}#projects` },
    { label: 'Skills', href: `${root}#skills` },
    { label: 'Blog', href: `${root}blog/` },
    { label: 'Contact', href: `${root}#contact` },
  ];

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-4 z-[60] -translate-y-[200%] rounded bg-pink px-4 py-2 font-bold text-crust transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>
      <nav
        aria-label="Main"
        className={`w-full fixed top-0 z-50 bg-base rounded-b-xl transition-transform duration-500 ease-in-out focus-within:translate-y-0 ${
          visible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center justify-between px-3 py-0.5 md:px-4 md:py-1">
          <a
            href={`${root}#about`}
            className="flex h-11 items-center rounded-lg px-1 font-mono text-xl font-bold text-pink no-underline transition-colors hover:text-mauve"
            aria-label={root ? 'Spas Zahariev, home' : 'Back to top'}
          >
            sz
            <span
              className="ml-1 h-5 w-2.5 bg-mauve motion-safe:animate-cursor"
              aria-hidden
            />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-text cursor-pointer hover:bg-surface0 hover:text-pink px-3 py-2 rounded-md transition-colors no-underline"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Mobile menu */}
          <div className="md:hidden">
            <MobileMenu menuItems={navItems}>
              <Menu
                size={20}
                strokeWidth={1.75}
                className="opacity-90"
                aria-hidden
              />
            </MobileMenu>
          </div>
        </div>
      </nav>
    </>
  );
}

export default NavBar;
