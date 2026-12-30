import { Box, Button, Card, CardActions, CardContent, Chip, Link as MuiLink, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { Link } from 'react-router-dom';
import { ListingContact, ListingPhoto, ListingPrice } from './ListingDisplay';
import { availableQuantity } from './listingKinds';
import '../../styles/marketplace.css';

export default function ListingCards({ listings, onEdit, onRemove, removingId, showFarm = true }) {
  return (
    <Box sx={{
      display: 'grid', gap: 2,
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }
    }}>
      {listings.map((listing) => (
        <Card key={listing.id} component="article" variant="outlined" className="fm-market-card"
          sx={{ display: 'flex', flexDirection: 'column', overflowWrap: 'anywhere' }}>
          <div className="fm-card-photo">
            <ListingPhoto photo={listing.photos?.[0]} alt="" />
          </div>
          <CardContent sx={{ flexGrow: 1 }}>
            <Chip label={listing.species} size="small" sx={{ bgcolor: 'var(--fm-mint)', color: 'primary.dark', fontWeight: 600 }} />
            <Typography component="h3" variant="h5" sx={{ mt: 1.4, mb: 0.5 }}>
              {listing.hidden ? listing.name : <Link className="fm-listing-title-link" to={'/store/' + listing.id}>{listing.name}</Link>}
            </Typography>
            {listing.hidden && <Chip label="Hidden from the Store" size="small" />}
            {showFarm && (
              <Typography variant="body2" fontWeight={700}>
                {listing.farmId ? (
                  <MuiLink component={Link} to={'/farms/' + listing.farmId}>{listing.farmName}</MuiLink>
                ) : listing.farmName}
              </Typography>
            )}
            <Stack direction="row" alignItems="flex-start" spacing={0.4} color="text.secondary">
              <PlaceOutlinedIcon sx={{ mt: '1px', fontSize: 17 }} />
              <Typography variant="body2">{listing.location}</Typography>
            </Stack>
            <div className="fm-listing-facts">
              <ListingPrice priceCents={listing.priceCents} unit={listing.unit} />
              <Typography variant="caption" color="text.secondary" fontWeight={700}>{availableQuantity(listing)}</Typography>
            </div>
          </CardContent>
          <CardActions sx={{ px: 2.75, pb: 2.75, flexWrap: 'wrap', gap: 1, '& > :not(:first-of-type)': { ml: 0 } }}>
            {onRemove ? (
              <>
                {onEdit && (
                  <Button variant="outlined" size="small" disabled={removingId === listing.id} onClick={() => onEdit(listing)}>
                    Edit listing
                  </Button>
                )}
                <Button color="error" size="small" disabled={removingId === listing.id} onClick={() => onRemove(listing)}>
                  Remove listing
                </Button>
              </>
            ) : <ListingContact listing={listing} />}
          </CardActions>
        </Card>
      ))}
    </Box>
  );
}
