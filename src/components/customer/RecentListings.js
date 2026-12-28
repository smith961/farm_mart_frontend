import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ListingCards from './ListingCards';

export default function RecentListings() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/listings', { params: { limit: 3 }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setListings(data);
      })
      .catch(() => {
        // Leave the marketplace link in the hero available when listings cannot load.
      });
    return () => controller.abort();
  }, []);

  if (!listings.length) return null;

  return (
    <section className="fm-recent-listings" aria-labelledby="recent-listings-heading">
      <div className="fm-wrap">
        <div className="fm-category-header">
          <h2 id="recent-listings-heading" className="fm-section-title">Recent listings</h2>
          <Button component={Link} to="/store" endIcon={<ArrowForwardIcon />}>View all listings</Button>
        </div>
        <ListingCards listings={listings} />
      </div>
    </section>
  );
}
