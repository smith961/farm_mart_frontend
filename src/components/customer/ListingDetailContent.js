import { useState } from 'react';
import { Chip, Link, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { Link as RouterLink } from 'react-router-dom';
import { ListingContact, ListingPhoto, ListingPrice } from './ListingDisplay';
import { availableQuantity } from './listingKinds';

export default function ListingDetailContent({ listing, preview = false }) {
  const [selected, setSelected] = useState(0);
  const photos = listing.photos || [];
  const currentPhoto = photos[selected] || photos[0];
  return (
    <div className="fm-listing-detail">
      <div>
        <div className="fm-listing-main-photo">
          <ListingPhoto photo={currentPhoto} alt={`${listing.name} · Photo ${selected + 1}`} eager />
        </div>
        {photos.length > 1 && (
          <div className="fm-listing-thumbnails" role="group" aria-label="Listing photos">
            {photos.map((photo, index) => (
              <button type="button" key={photo.id} onClick={() => setSelected(index)}
                aria-label={`Show photo ${index + 1}`} aria-pressed={index === selected}>
                <ListingPhoto photo={photo} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <Stack spacing={2} alignItems="flex-start" className="fm-listing-detail-copy">
        <Chip label={listing.species} size="small" sx={{ bgcolor: 'var(--fm-mint)', color: 'primary.dark' }} />
        <Typography component={preview ? 'h3' : 'h1'} className="fm-listing-detail-title">{listing.name}</Typography>
        <div>
          {!preview && listing.farmId ? (
            <Link component={RouterLink} to={'/farms/' + listing.farmId} fontWeight={600}>{listing.farmName}</Link>
          ) : (
            <Typography fontWeight={600}>{listing.farmName}</Typography>
          )}
          <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
            <PlaceOutlinedIcon sx={{ fontSize: 17 }} />
            <Typography variant="body2">{listing.location}</Typography>
          </Stack>
        </div>
        <div>
          <ListingPrice priceCents={listing.priceCents} unit={listing.unit} />
          <Typography variant="body2" color="text.secondary">{availableQuantity(listing)}</Typography>
        </div>
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          <ListingContact listing={listing} preview={preview} />
        </Stack>
        <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>{listing.description}</Typography>
      </Stack>
    </div>
  );
}
