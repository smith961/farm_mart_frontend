import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Paper, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link, useNavigate } from 'react-router-dom';
import ListingForm from '../components/farmer/ListingForm';
import ListingCards from '../components/customer/ListingCards';
import api, { errorMessage } from '../services/api';

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const [farmer, setFarmer] = useState(undefined);
  const [signedIn, setSignedIn] = useState(false);
  const [listings, setListings] = useState(null);
  const [retry, setRetry] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState(null);
  const [removeListing, setRemoveListing] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [creatingFarm, setCreatingFarm] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function loadDashboard() {
      try {
        const session = await api.get('/session', options);
        if (session.data.farmer) {
          const response = await api.get('/my-listings', options);
          if (controller.signal.aborted) return;
          setListings(response.data);
        }
        if (!controller.signal.aborted) {
          setSignedIn(session.data.signedIn);
          setFarmer(session.data.farmer);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(errorMessage(error, 'The dashboard could not be loaded.'));
        }
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [retry]);

  async function saveListing(values) {
    const editing = editor.listing;
    const { data } = editing
      ? await api.patch('/listings/' + editing.id, values, { timeout: 120000 })
      : await api.post('/listings', values, { timeout: 120000 });
    setListings((current) => editing ? current.map((listing) => listing.id === data.id ? data : listing) : [data, ...current]);
    setActionError('');
    setNotice(editing ? 'Your listing was updated.' : 'Your listing is live in the Store.');
  }

  async function confirmRemoval() {
    setRemoving(true);
    setNotice('');
    setActionError('');
    try {
      await api.delete('/listings/' + removeListing.id);
      setListings((current) => current.filter(({ id }) => id !== removeListing.id));
      setNotice('The listing was removed from the Store.');
    } catch (error) {
      setActionError(errorMessage(error, 'The listing could not be removed.'));
    } finally {
      setRemoving(false);
      setRemoveListing(null);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setActionError('');
    try {
      await api.delete('/session');
      navigate('/store');
    } catch (error) {
      setActionError(errorMessage(error, 'You could not be signed out. Try again.'));
    } finally {
      setSigningOut(false);
    }
  }

  async function createFarm(event) {
    event.preventDefault();
    setCreatingFarm(true);
    setActionError('');
    const farmName = new FormData(event.currentTarget).get('farmName');
    try {
      const { data } = await api.put('/farmers/me', { farmName });
      setListings([]);
      setFarmer(data.farmer);
    } catch (error) {
      setActionError(errorMessage(error, 'The farm profile could not be saved. Try again.'));
    } finally {
      setCreatingFarm(false);
    }
  }

  if (loadError) {
    return <div className="fm-wrap fm-page"><Alert severity="error" action={<Button color="inherit" onClick={() => {
      setLoadError('');
      setRetry((current) => current + 1);
    }}>Retry</Button>}>{loadError}</Alert></div>;
  }

  if (farmer === undefined) return (
    <div className="fm-wrap fm-page"><CircularProgress aria-label="Loading farmer dashboard" /></div>
  );

  if (!farmer && signedIn) {
    return (
      <div className="fm-wrap fm-page"><Stack component={Paper} variant="outlined" spacing={2} sx={{ maxWidth: 510, p: { xs: 2.5, sm: 4 }, mx: 'auto' }}>
        <Typography component="h1" variant="h3" fontSize={{ xs: '2.2rem', sm: '3rem' }}>Set up your farm profile</Typography>
        <Typography>Buyers will see your farm name on your public profile and listings.</Typography>
        {actionError && <Alert severity="error">{actionError}</Alert>}
        <Stack component="form" onSubmit={createFarm} spacing={2} alignItems="flex-start">
          <TextField fullWidth name="farmName" label="Farm name" autoComplete="organization" required
            slotProps={{ htmlInput: { maxLength: 100 } }} />
          <Button type="submit" variant="contained" disabled={creatingFarm}>Save farm profile</Button>
        </Stack>
        <Button onClick={signOut} disabled={signingOut} sx={{ alignSelf: 'flex-start' }}>Sign out</Button>
      </Stack></div>
    );
  }

  if (!farmer) {
    return (
      <div className="fm-wrap fm-page">
        <section className="fm-store-banner" aria-labelledby="farmer-heading">
          <div>
            <p className="fm-eyebrow">For farmers</p>
            <h1 id="farmer-heading" className="fm-heading">Sell directly from your farm</h1>
            <p>Sign in to list livestock or produce, set your prices, and manage your listings.</p>
          </div>
          <Button component={Link} to="/signup" variant="contained" className="fm-inverted-button">Register as a farmer</Button>
        </section>
        <Stack component={Paper} variant="outlined" spacing={1} alignItems="start"
          sx={{ maxWidth: 480, mt: 3, p: 3 }}>
          <Typography component="h2" variant="h5">Already have a farmer account?</Typography>
          <Button component={Link} to="/login" variant="outlined">Farmer login</Button>
        </Stack>
      </div>
    );
  }

  return (
    <Stack className="fm-wrap fm-page" spacing={3}>
      <Stack component={Paper} variant="outlined" direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'start', sm: 'center' }} justifyContent="space-between" spacing={2}
        sx={{ p: { xs: 2.5, sm: 4 }, bgcolor: 'var(--fm-mint)' }}>
        <Box sx={{ overflowWrap: 'anywhere' }}>
          <p className="fm-eyebrow">Farmer dashboard</p>
          <h1 className="fm-heading" style={{ marginTop: 9 }}>{farmer.farmName}</h1>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button component={Link} to={'/farms/' + farmer.id} variant="outlined">View public profile</Button>
          <Button onClick={signOut} disabled={signingOut}>Sign out</Button>
        </Stack>
      </Stack>
      {actionError && <Alert severity="error">{actionError}</Alert>}
      {notice && <Alert severity="success" action={<Button color="inherit" component={Link} to="/store">View Store</Button>}>{notice}</Alert>}
      <Stack component="section" aria-labelledby="farmer-listings-heading" spacing={2}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap>
          <h2 id="farmer-listings-heading" className="fm-section-title">Your listings</h2>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditor({ listing: null })}>Create listing</Button>
        </Stack>
        {listings.length > 0 ? (
          <ListingCards listings={listings} onEdit={(listing) => setEditor({ listing })}
            onRemove={setRemoveListing} removingId={removing ? removeListing?.id : undefined} />
        ) : (
          <div className="fm-empty-state">
            <Typography component="h3" variant="h5">You haven’t published any listings yet</Typography>
            <Typography color="text.secondary">Create a listing with your price and contact details to appear in the Store.</Typography>
          </div>
        )}
      </Stack>
      {editor && <ListingForm listing={editor.listing} farmName={farmer.farmName}
        onClose={() => setEditor(null)} onSave={saveListing} />}
      <Dialog open={Boolean(removeListing)} onClose={() => !removing && setRemoveListing(null)}
        aria-labelledby="remove-listing-title">
        <DialogTitle id="remove-listing-title">Remove listing?</DialogTitle>
        <DialogContent>Buyers will no longer see this listing in the Store.</DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoveListing(null)} disabled={removing}>Cancel</Button>
          <Button onClick={confirmRemoval} color="error" disabled={removing}>Remove listing</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
