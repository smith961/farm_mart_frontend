import { Box, Button, Typography } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import HideImageOutlinedIcon from '@mui/icons-material/HideImageOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { listingUnit } from './listingKinds';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function ListingPrice({ priceCents, unit }) {
  return <Box>
    <span className="fm-listing-price">{usd.format(priceCents / 100)}</span>
    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
      USD per {listingUnit(unit).singular}
    </Typography>
  </Box>;
}

export function ListingPhoto({ photo, alt, eager = false }) {
  return photo ? (
    <img className="fm-listing-photo" src={photo.url} alt={alt} loading={eager ? 'eager' : 'lazy'} />
  ) : (
    <div className="fm-photo-placeholder">
      <HideImageOutlinedIcon aria-hidden="true" />
      <Typography variant="caption">No photo uploaded</Typography>
    </div>
  );
}

export function ListingContact({ listing, preview = false }) {
  const subject = encodeURIComponent(`Farm Mart inquiry: ${listing.name}`);
  const phone = (listing.contactPhone || '').replace(/[\s().-]/g, '');
  const whatsappNumber = phone.match(/^(?:\+|00)([1-9]\d{6,14})$/)?.[1];
  const message = encodeURIComponent(`Hi, I found your listing for ${listing.name} on FarmMart. Is it still available?`);
  return <>
    {listing.contactEmail && (
      <Button component={preview ? 'button' : 'a'} variant="contained" size="small" startIcon={<EmailOutlinedIcon />}
        disabled={preview}
        href={preview ? undefined : `mailto:${encodeURIComponent(listing.contactEmail).replace('%40', '@')}?subject=${subject}`}>
        Email farmer
      </Button>
    )}
    {listing.contactPhone && (
      <Button component={preview ? 'button' : 'a'} variant="outlined" size="small" startIcon={<PhoneOutlinedIcon />}
        disabled={preview}
        href={preview ? undefined : `tel:${listing.contactPhone}`}>
        Call {listing.contactPhone}
      </Button>
    )}
    {whatsappNumber && (
      <Button component={preview ? 'button' : 'a'} variant="outlined" size="small" startIcon={<WhatsAppIcon />}
        disabled={preview}
        href={preview ? undefined : `https://wa.me/${whatsappNumber}?text=${message}`}
        target={preview ? undefined : '_blank'} rel={preview ? undefined : 'noopener noreferrer'}>
        WhatsApp farmer
      </Button>
    )}
  </>;
}
