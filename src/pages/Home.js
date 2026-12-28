import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import GrassIcon from '@mui/icons-material/Grass';
import { animalCategories } from '../components/customer/animalCategories';
import RecentListings from '../components/customer/RecentListings';
import HeroCarousel from '../components/scene/HeroCarousel';
import '../styles/home.css';

export default function Home() {
  return (
    <div className="fm-home">
      <section className="fm-hero" aria-labelledby="home-heading">
        <div className="fm-wrap fm-hero-layout">
          <div className="fm-hero-copy">
            <p className="fm-eyebrow">Direct from the farmer</p>
            <h1 id="home-heading">Livestock and produce <em>from the farm.</em></h1>
            <p className="fm-hero-description">Shop livestock and fresh produce at farmer-set prices. Contact the farmer directly to arrange a purchase.</p>
            <div className="fm-action-row">
              <Button component={Link} to="/store" variant="contained" size="large" endIcon={<ArrowForwardIcon />} className="fm-hero-browse">
                Browse marketplace
              </Button>
              <Button component={Link} to="/dashboard" variant="outlined" size="large" className="fm-outline-on-dark">Start selling</Button>
            </div>
          </div>
        </div>
        <HeroCarousel />
      </section>

      <RecentListings />

      <section className="fm-categories" aria-labelledby="categories-heading">
        <div className="fm-wrap">
          <div className="fm-category-header">
            <h2 id="categories-heading" className="fm-section-title">Browse categories</h2>
            <Button component={Link} to="/store" endIcon={<ArrowForwardIcon />}>View all listings</Button>
          </div>
          <div className="fm-category-grid">
            <Link className="fm-category" to="/store?kind=produce">
              <span className="fm-category-produce" aria-hidden="true"><GrassIcon /></span>
              <strong>Farm produce</strong>
              <ArrowForwardIcon aria-hidden="true" />
            </Link>
            {animalCategories.map(({ id, label, image }) => (
              <Link className="fm-category" to={'/store?category=' + id} key={id}>
                <img src={image} alt="" width="84" height="84" loading="lazy" />
                <strong>{label}</strong>
                <ArrowForwardIcon aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="fm-farmer-callout" aria-labelledby="farmer-callout-heading">
        <div className="fm-wrap fm-farmer-inner">
          <div>
            <h2 id="farmer-callout-heading" className="fm-section-title">Have livestock or produce to sell?</h2>
            <p>Set your own price and let buyers contact you directly.</p>
            <div className="fm-action-row">
              <Button component={Link} to="/dashboard" size="large" variant="contained" className="fm-inverted-button">
                Create a listing
              </Button>
              <Button component={Link} to="/aboutus" size="large" variant="outlined" className="fm-outline-on-dark">
                How it works
              </Button>
            </div>
          </div>
          <img src="/images/farmer-hero.png" alt="A farmer working among crops" loading="lazy" />
        </div>
      </section>

    </div>
  );
}
