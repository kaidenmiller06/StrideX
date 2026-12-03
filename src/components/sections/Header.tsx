import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Person, List, X } from 'react-bootstrap-icons';
import { toast } from 'react-hot-toast';

import NavItem from '../ui/NavItem';
import { authClient, logoutState } from '../../lib/authClient';
import logo from '../../assets/branding/logo.svg';

/**
 * Header component for the application, containing navigation links to the main sections.
 */
function Header({ highlightProfile = false }: { highlightProfile?: boolean }) {
  const { data: session } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  // Sign out the user.
  const handleLogout = async () => {
    closeMenu();
    logoutState.intentional = true;
    await authClient.signOut();
    toast.success('You have been logged out', { id: 'logout-success' });
  };

  const navLinks = (
    <>
      <NavItem to="/" end>Home</NavItem>
      <NavItem to="/events" end>Events</NavItem>
      {session && <NavItem to="/store" end>Store</NavItem>}
      {session && <NavItem to="/connections">Connections</NavItem>}
    </>
  );

  const logoutButton = (
    <button
      onClick={handleLogout}
      className="font-orbitron font-bold text-white cursor-pointer hover:underline active:text-stridex-green-active"
    >
      Log out
    </button>
  );

  return (
    <header className="relative z-[1100] bg-stridex-black">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-4 py-1">
        {/* Logo and desktop navigation */}
        <div className="flex">
          <Link to="/" onClick={closeMenu} className="shrink-0">
            <img src={logo} alt="StrideX" className="h-[50px] w-auto py-2" />
          </Link>
          <nav className="hidden md:flex items-center gap-4 mx-4">{navLinks}</nav>
        </div>

        {/* Auth, profile, and menu button */}
        <div className="flex items-center gap-2 md:gap-4">
          {session ? (
            <>
              <div className="hidden md:block">{logoutButton}</div>
              <Link
                to="/profile"
                onClick={closeMenu}
                aria-label="Profile"
                className={`shrink-0 p-2 active:text-stridex-green-active ${highlightProfile ? 'text-stridex-green' : 'text-white'}`}
              >
                {session.user?.image ? (
                  <img
                    src={session.user.image}
                    alt="Profile"
                    className={`h-8 w-8 rounded-full object-cover hover:ring-2 hover:ring-stridex-green-hover active:ring-2 active:ring-stridex-green-active ${highlightProfile ? 'ring-2 ring-stridex-green' : ''}`}
                  />
                ) : (
                  <Person size={30} />
                )}
              </Link>
            </>
          ) : (
            <NavItem to="/auth" end>Log in</NavItem>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="p-2 text-white md:hidden"
          >
            {menuOpen ? <X size={30} /> : <List size={30} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav
          onClick={closeMenu}
          className="absolute left-0 top-full flex w-full flex-col items-start gap-5 border-t border-white/10 bg-stridex-black px-6 py-5 shadow-lg md:hidden"
        >
          {navLinks}
          {session && logoutButton}
        </nav>
      )}
    </header>
  );
}

export default Header;