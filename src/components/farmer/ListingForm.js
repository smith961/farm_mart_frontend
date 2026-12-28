import { useEffect, useRef, useState } from 'react';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem,
  Stack, TextField, Typography,
} from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import ListingDetailContent from '../customer/ListingDetailContent';
import { ListingPhoto } from '../customer/ListingDisplay';
import { listingKinds, listingUnit, produceUnits } from '../customer/listingKinds';
import { errorMessage } from '../../services/api';

const maxPhotos = 4;
const maxBytes = 5 * 1024 * 1024;
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function ListingForm({ listing, farmName, onClose, onSave }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [photos, setPhotos] = useState(listing?.photos || []);
  const [values, setValues] = useState(() => ({
    name: listing?.name || '',
    kind: listing?.kind || 'livestock',
    unit: listing?.unit || 'animal',
    species: listing?.species || '',
    location: listing?.location || '',
    price: listing ? (listing.priceCents / 100).toFixed(2) : '',
    quantity: listing ? String(listing.quantity) : '',
    description: listing?.description || '',
    contactEmail: listing?.contactEmail || '',
    contactPhone: listing?.contactPhone || '',
  }));
  const localUrls = useRef(new Set());
  const action = listing ? 'Save changes' : 'Publish listing';
  const isProduce = values.kind === 'produce';
  const typeLabel = isProduce ? 'Produce type' : 'Animal type';
  const unit = listingUnit(values.unit);

  useEffect(() => {
    const urls = localUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function input(name) {
    return {
      name,
      value: values[name],
      disabled: pending,
      onChange: (event) => {
        const value = event.target.value;
        setValues((current) => ({ ...current, [name]: value }));
      },
    };
  }

  function addPhotos(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    if (photos.length + files.length > maxPhotos) {
      setError('A listing can have up to 4 photos.');
      return;
    }
    if (files.some((file) => file.size > maxBytes || (file.type && !photoTypes.includes(file.type)))) {
      setError('Choose JPEG, PNG, or WebP photos, 5 MB or smaller.');
      return;
    }
    const added = files.map((file) => {
      const url = URL.createObjectURL(file);
      localUrls.current.add(url);
      return { id: url, url, file };
    });
    setPhotos((current) => [...current, ...added]);
    setError('');
  }

  function removePhoto(photo) {
    if (photo.file) {
      URL.revokeObjectURL(photo.url);
      localUrls.current.delete(photo.url);
    }
    setPhotos((current) => current.filter(({ id }) => id !== photo.id));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    if (['name', 'species', 'location', 'description'].some((field) => !values[field].trim())) {
      setError(`Enter a listing title, ${typeLabel.toLowerCase()}, pickup area, and description.`);
      return;
    }
    if (!values.contactEmail.trim() && !values.contactPhone.trim()) {
      setError('Enter a public email or phone number so buyers can reach you.');
      return;
    }
    if (event.nativeEvent.submitter?.value === 'preview') {
      setPreview(true);
      return;
    }
    const body = new FormData();
    for (const [name, value] of Object.entries(values)) body.append(name, value.trim());
    for (const photo of photos) {
      if (photo.file) body.append('photos', photo.file);
      else body.append('keepPhotoId', String(photo.id));
    }
    setPending(true);
    try {
      await onSave(body);
      onClose();
    } catch (requestError) {
      setError(errorMessage(requestError, 'The listing could not be saved. Try again.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open onClose={() => !pending && onClose()} fullWidth maxWidth={preview ? 'md' : 'sm'} aria-labelledby="listing-title">
      <form onSubmit={handleSubmit}>
        <DialogTitle id="listing-title">
          {preview ? 'Preview listing' : listing ? 'Edit listing' : 'Create listing'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {preview ? <ListingDetailContent preview listing={{
              ...values, farmName, photos, priceCents: Math.round(Number(values.price) * 100),
            }} /> : <>
            <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }}>
              <TextField fullWidth select label="Listing category" value={values.kind}
                disabled={pending} onChange={(event) => {
                  const kind = event.target.value;
                  setValues((current) => ({ ...current, kind, unit: kind === 'produce' ? 'kg' : 'animal' }));
                }}>
                {listingKinds.map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
              </TextField>
              {isProduce && (
                <TextField fullWidth select {...input('unit')} label="Selling unit">
                  {produceUnits.map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
                </TextField>
              )}
            </Stack>
            <TextField autoFocus {...input('name')} label="Listing title" required
              slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField {...input('species')} label={typeLabel}
              placeholder={isProduce ? 'Tomatoes, maize, mangoes...' : 'Cattle, goats, poultry...'}
              required slotProps={{ htmlInput: { maxLength: 60 } }} />
            <TextField {...input('location')} label="Pickup area" placeholder="Town or region" required
              slotProps={{ htmlInput: { maxLength: 120 } }} />
            <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }}>
              <TextField fullWidth {...input('price')} label={`Price per ${unit.singular} (USD)`} required type="number"
                slotProps={{
                  htmlInput: { min: '0.01', max: '9999999.99', step: '0.01' },
                  input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }
                }} />
              <TextField fullWidth {...input('quantity')} label={`Quantity available (${unit.plural})`} required type="number"
                slotProps={{ htmlInput: { min: 1, max: 999999, step: 1 } }} />
            </Stack>
            <TextField {...input('description')} label="Description" required multiline minRows={3}
              slotProps={{ htmlInput: { maxLength: 1000 } }} />
            <Stack spacing={1} alignItems="flex-start">
              <Typography component="h3" fontWeight={600}>Listing photos</Typography>
              <Typography variant="body2" color="text.secondary">
                Add up to four photos of what you’re selling. Each can be up to 5 MB.
              </Typography>
              <div className="fm-upload-previews">
                {photos.map((photo, index) => (
                  <Stack key={photo.id} spacing={0.25}>
                    <div className="fm-upload-thumbnail">
                      <ListingPhoto photo={photo} alt={`Listing photo ${index + 1}`} />
                    </div>
                    <Button type="button" size="small" color="error" disabled={pending} onClick={() => removePhoto(photo)}
                      aria-label={`Remove photo ${index + 1}`}>
                      Remove
                    </Button>
                  </Stack>
                ))}
              </div>
              <Button component="label" role={undefined} tabIndex={-1} variant="outlined"
                startIcon={<AddPhotoAlternateOutlinedIcon />} disabled={pending || photos.length >= maxPhotos}>
                Add photos
                <input className="fm-upload-input" type="file" accept={photoTypes.join(',')} multiple
                  disabled={pending || photos.length >= maxPhotos} onChange={addPhotos} />
              </Button>
            </Stack>
            <Typography variant="body2">
              Add a public email, a public phone number, or both. Anyone who can see the listing can use these details to contact you.
            </Typography>
            <TextField {...input('contactEmail')} label="Public contact email" type="email"
              slotProps={{ htmlInput: { maxLength: 250 } }} />
            <TextField {...input('contactPhone')} label="Public contact phone" type="tel"
              helperText="Use + followed by your country code and number to let buyers contact you on WhatsApp."
              slotProps={{ htmlInput: { maxLength: 32 } }} />
            </>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid', borderColor: 'divider', px: 3, py: 1.75, flexWrap: 'wrap' }}>
          <Button onClick={preview ? () => setPreview(false) : onClose} disabled={pending}>
            {preview ? 'Back to editing' : 'Cancel'}
          </Button>
          {!preview && <Button type="submit" value="preview" variant="outlined" disabled={pending}>Preview listing</Button>}
          <Button type="submit" value="save" variant="contained" disabled={pending}>
            {pending ? 'Saving…' : action}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
