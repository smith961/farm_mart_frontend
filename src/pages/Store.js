import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Collapse, InputAdornment, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import TuneIcon from '@mui/icons-material/Tune';
import { Link, useSearchParams } from 'react-router-dom';
import ListingCards from '../components/customer/ListingCards';
import { animalCategories } from '../components/customer/animalCategories';
import { listingKinds } from '../components/customer/listingKinds';
import api, { errorMessage } from '../services/api';
import '../styles/marketplace.css';

const emptyFilters = { species: '', pickup: '', minPrice: '', maxPrice: '' };

export default function Store() {
  const [listings, setListings] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [params, setParams] = useSearchParams();
  const requestedKind = params.get('kind');
  const category = requestedKind === 'produce' ? undefined :
    animalCategories.find(({ id }) => id === params.get('category'));
  const kind = listingKinds.some(({ value }) => value === requestedKind) ? requestedKind : category ? 'livestock' : '';

  useEffect(() => {
    const controller = new AbortController();
    api.get('/listings', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setListings(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError, 'Listings could not be loaded.'));
      });
    return () => controller.abort();
  }, [retry]);

  const categoryListings = listings?.filter((listing) =>
    (!kind || (listing.kind || 'livestock') === kind) && (!category || category.pattern.test(listing.species))
  );
  const listingTypes = new Map(categoryListings?.map(({ species }) => [species.toLowerCase(), species]));
  const activeSpecies = listingTypes.has(filters.species) ? filters.species : '';
  const typeLabel = kind === 'livestock' ? 'Animal type' : kind === 'produce' ? 'Produce type' : 'Product type';
  const pickup = filters.pickup.trim().toLowerCase();
  const minPrice = filters.minPrice === '' ? 0 : Math.round(Number(filters.minPrice) * 100);
  const maxPrice = filters.maxPrice === '' ? Infinity : Math.round(Number(filters.maxPrice) * 100);
  const invalidRange = minPrice < 0 || maxPrice < minPrice;
  const filterCount = [activeSpecies, pickup, filters.minPrice || filters.maxPrice].filter(Boolean).length;
  const query = search.trim().toLowerCase();
  const visible = categoryListings?.filter((listing) =>
    (!activeSpecies || listing.species.toLowerCase() === activeSpecies) &&
    listing.location.toLowerCase().includes(pickup) &&
    (invalidRange || (listing.priceCents >= minPrice && listing.priceCents <= maxPrice)) &&
    [listing.name, listing.species, listing.description, listing.location, listing.farmName]
      .some((field) => field.toLowerCase().includes(query))
  );

  function clearCategory() {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('category');
      return next;
    });
  }

  function clearFilters() {
    setSearch('');
    setFilters(emptyFilters);
    changeKind('');
  }

  function changeKind(value) {
    changeFilter('species', '');
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('category');
      if (value) next.set('kind', value);
      else next.delete('kind');
      return next;
    });
  }

  function changeFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="fm-wrap fm-page">
      <section className="fm-store-banner" aria-labelledby="store-heading">
        <div>
          <h1 id="store-heading" className="fm-heading">Farm marketplace</h1>
          <p>Find livestock and fresh produce, compare prices, and contact the farmer directly.</p>
        </div>
        <Button component={Link} to="/dashboard" variant="contained" className="fm-inverted-button"
          endIcon={<ArrowOutwardIcon />}>Start selling</Button>
      </section>
      <section aria-labelledby="listing-results" className="fm-store-results">
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" role="group"
          aria-label="Listing category" sx={{ mb: 2 }}>
          {[{ value: '', label: 'All listings' }, ...listingKinds].map(({ value, label }) => (
            <Button key={label} size="small" variant={kind === value ? 'contained' : 'outlined'}
              aria-pressed={kind === value} onClick={() => changeKind(value)}>
              {label}
            </Button>
          ))}
        </Stack>
        <div className="fm-store-search">
          <TextField id="marketplace-search" label="Search listings" placeholder="Search by product, farm, or area" value={search}
            onChange={(event) => setSearch(event.target.value)}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }} />
          <Button variant="outlined" startIcon={<TuneIcon />} onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen} aria-controls="listing-filters">
            Filters{filterCount > 0 ? ` (${filterCount})` : ''}
          </Button>
        </div>
        <Collapse in={filtersOpen} id="listing-filters">
          <div className="fm-filters" role="group" aria-label="Listing filters">
            <TextField select label={typeLabel} value={activeSpecies}
              onChange={(event) => changeFilter('species', event.target.value)}>
              <MenuItem value="">All types</MenuItem>
              {[...listingTypes].sort(([, left], [, right]) => left.localeCompare(right)).map(([key, label]) =>
                <MenuItem key={key} value={key}>{label}</MenuItem>
              )}
            </TextField>
            <TextField label="Pickup area" value={filters.pickup}
              onChange={(event) => changeFilter('pickup', event.target.value)} />
            <TextField label="Min price (USD)" type="number" value={filters.minPrice}
              onChange={(event) => changeFilter('minPrice', event.target.value)}
              slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />
            <TextField label="Max price (USD)" type="number" value={filters.maxPrice}
              onChange={(event) => changeFilter('maxPrice', event.target.value)}
              error={invalidRange} helperText={invalidRange ? 'Enter a valid price range.' : undefined}
              slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />
          </div>
        </Collapse>
        <Stack direction="row" className="fm-results-heading" gap={1.5} alignItems="center" flexWrap="wrap">
          <h2 id="listing-results" className="fm-section-title">Available listings</h2>
          {visible && (
            <Typography fontSize=".9rem" color="text.secondary" role="status">
              {visible.length} {visible.length === 1 ? 'listing' : 'listings'}
            </Typography>
          )}
          {category && <Chip label={category.label} size="small" onDelete={clearCategory} aria-label={'Clear ' + category.label + ' category'} />}
          {(kind || category || query || filterCount > 0) && <Button size="small" onClick={clearFilters}>Clear filters</Button>}
        </Stack>
        {error ? (
          <Alert severity="error" action={<Button color="inherit" onClick={() => {
            setError('');
            setRetry((current) => current + 1);
          }}>Retry</Button>}>{error}</Alert>
        ) : !listings ? (
          <Box className="fm-empty-state"><CircularProgress aria-label="Loading listings" /></Box>
        ) : visible.length ? (
          <ListingCards listings={visible} />
        ) : (
          <div className="fm-empty-state">
            <span className="fm-empty-icon"><Inventory2OutlinedIcon aria-hidden="true" /></span>
            <Typography component="h3" variant="h5">
              {listings.length ? 'No listings match your filters' : 'No products have been listed yet'}
            </Typography>
            {!listings.length && !kind && !query && filterCount === 0 && (
              <Button component={Link} to="/dashboard" endIcon={<ArrowOutwardIcon />}>Create a listing</Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
