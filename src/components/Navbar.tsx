import { Fragment, useEffect, useState } from 'react';

export type NavDestination = 'work' | 'about' | 'resume' | 'contact';

interface NavbarProps {
  onSelectDestination: (destination: NavDestination) => void;
  onResetHome: () => void;
}

const NAV_LINKS: Array<{ id: NavDestination; label: string; href: string }> = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'resume', label: 'Resume', href: '#resume' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

function AsteriskMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="butt"
      aria-hidden="true"
      className="w-[20px] h-[20px] sm:w-[24px] sm:h-[24px] text-white shrink-0 select-none"
    >
      <line x1="12" y1="2.5" x2="12" y2="21.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
      <line x1="5.3" y1="5.3" x2="18.7" y2="18.7" />
      <line x1="18.7" y1="5.3" x2="5.3" y2="18.7" />
    </svg>
  );
}

export function Navbar({ onSelectDestination, onResetHome }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    destination: NavDestination
  ) => {
    event.preventDefault();
    onSelectDestination(destination);
    setMenuOpen(false);
  };

  const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onResetHome();
    setMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-30 w-full px-5 sm:px-8 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-5 sm:py-5 flex justify-between items-center bg-gradient-to-b from-black/45 via-black/15 to-transparent md:bg-none">
        {/* Left: Logo */}
        <a
          href="#top"
          onClick={handleLogoClick}
          className="flex items-center gap-2.5 sm:gap-3 shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span className="text-[21px] sm:text-[26px] tracking-tight text-white [font-family:var(--font-heading)] leading-none whitespace-nowrap">
            Raj Aryan
          </span>
          <AsteriskMark />
        </a>

        {/* Center: Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center text-[23px] text-white"
        >
          {NAV_LINKS.map((link, index) => (
            <Fragment key={link.id}>
              <a
                href={link.href}
                onClick={(event) => handleLinkClick(event, link.id)}
                className="hover:opacity-60 transition-opacity whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {link.label}
              </a>
              {index < NAV_LINKS.length - 1 && (
                <span aria-hidden="true" className="whitespace-pre select-none">
                  {', '}
                </span>
              )}
            </Fragment>
          ))}
        </nav>

        {/* Right: Desktop CTA */}
        <a
          href="#contact"
          onClick={(event) => handleLinkClick(event, 'contact')}
          className="hidden md:inline-block text-[23px] text-white underline underline-offset-2 hover:opacity-60 transition-opacity whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Get in touch
        </a>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-overlay"
          className="md:hidden flex flex-col justify-center items-center gap-[5px] w-10 h-10 -mr-2 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'rotate-45 translate-y-[7px]' : ''
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`block w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
            }`}
          />
        </button>
      </header>

      {/* Mobile Overlay */}
      <div
        id="mobile-nav-overlay"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-20 md:hidden bg-black/90 backdrop-blur-sm flex flex-col justify-center items-start px-8 gap-8 transition-opacity duration-300 ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col items-start gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(event) => handleLinkClick(event, link.id)}
              className="text-[32px] font-medium text-white hover:opacity-60 transition-opacity leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            tabIndex={menuOpen ? 0 : -1}
            onClick={(event) => handleLinkClick(event, 'contact')}
            className="text-[32px] font-medium text-white underline underline-offset-4 hover:opacity-60 transition-opacity leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Get in touch
          </a>
        </nav>
      </div>
    </>
  );
}
