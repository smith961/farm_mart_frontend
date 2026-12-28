import { Link } from 'react-router-dom';
import { Brand } from './Header';

export default function Footer() {
  return (
    <footer className="fm-footer">
      <div className="fm-wrap">
        <div className="fm-footer-main">
          <div className="fm-footer-intro">
            <Brand />
            <p>Buy livestock and farm produce directly from farmers.</p>
          </div>
          <nav aria-label="Marketplace links">
            <h2>Marketplace</h2>
            <Link to="/store">Browse marketplace</Link>
            <Link to="/dashboard">Start selling</Link>
            <Link to="/aboutus">How it works</Link>
          </nav>
          <nav aria-label="Support links">
            <h2>Support</h2>
            <Link to="/contactus">Contact FarmMart</Link>
            <a href="mailto:farmmart@moringa.com">farmmart@moringa.com</a>
          </nav>
        </div>
        <div className="fm-footer-bottom">© {new Date().getFullYear()} FarmMart</div>
      </div>
    </footer>
  );
}
