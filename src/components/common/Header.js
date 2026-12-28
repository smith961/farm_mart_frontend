import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Button, Drawer, IconButton, Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import '../../styles/navigation.css';

export function Brand() {
  return (
    <Link className="fm-brand" to="/" aria-label="FarmMart home">
      <span className="fm-brand-mark"><SpaOutlinedIcon aria-hidden="true" /></span>
      <span>FarmMart</span>
    </Link>
  );
}

const navigation = [
  { to: '/store', label: 'Marketplace' },
  { to: '/aboutus', label: 'How it works' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="fm-header">
      <a className="fm-skip" href="#main-content">Skip to main content</a>
      <div className="fm-wrap fm-header-inner">
        <Brand />
        <nav className="fm-desktop-nav" aria-label="Main navigation">
          {navigation.map(({ to, label }) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <div className="fm-header-actions">
          <Button component={Link} to="/login" variant="outlined" className="fm-nav-signin">Log in</Button>
          <Button component={Link} to="/dashboard" variant="contained" className="fm-nav-sell">Start selling</Button>
          <IconButton className="fm-mobile-menu" aria-label="Open navigation" aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'farm-mart-menu' : undefined} onClick={() => setMenuOpen(true)}>
            <MenuIcon />
          </IconButton>
        </div>
      </div>
      <Drawer anchor="right" open={menuOpen} onClose={closeMenu} slotProps={{
        paper: { sx: { width: 'min(340px, 88vw)', bgcolor: 'var(--fm-cool)' } },
      }}>
        <nav className="fm-drawer" id="farm-mart-menu" aria-label="Main navigation">
          <IconButton aria-label="Close navigation" onClick={closeMenu} autoFocus sx={{ alignSelf: 'flex-end' }}>
            <CloseIcon />
          </IconButton>
          {navigation.map(({ to, label }) => <NavLink key={to} to={to} onClick={closeMenu}>{label}</NavLink>)}
          <Stack gap={1.5} sx={{ mt: 2 }}>
            <Button component={Link} to="/login" variant="outlined" className="fm-nav-signin" onClick={closeMenu}>Log in</Button>
            <Button component={Link} to="/dashboard" variant="contained" className="fm-nav-sell" onClick={closeMenu}>Start selling</Button>
          </Stack>
        </nav>
      </Drawer>
    </header>
  );
}
