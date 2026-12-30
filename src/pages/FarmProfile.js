import { useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link, useParams } from 'react-router-dom';
import ListingCards from '../components/customer/ListingCards';
import api, { errorMessage } from '../services/api';

export default function FarmProfile() {
  const { farmId } = useParams();
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const current = result?.id === farmId ? result : null;
  const profile = current?.profile;

  useEffect(() => {
    const controller = new AbortController();
    api.get('/farms/' + encodeURIComponent(farmId), { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ id: farmId, profile: data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({
          id: farmId,
          error: errorMessage(error, 'The farm profile could not be loaded.'),
          missing: error.response?.status === 404,
        });
      });
    return () => controller.abort();
  }, [farmId, retry]);

  return (
    <Stack className="fm-wrap fm-page" spacing={3} alignItems="stretch">
      <Button component={Link} to="/store" startIcon={<ArrowBackIcon />} sx={{ alignSelf: 'flex-start' }}>
        Back to Store
      </Button>
      {!current && <CircularProgress aria-label="Loading farm profile" />}
      {current?.error && (
        <Alert severity="error" action={!current.missing && (
          <Button color="inherit" onClick={() => {
            setResult(null);
            setRetry((count) => count + 1);
          }}>Retry</Button>
        )}>{current.error}</Alert>
      )}
      {profile && (
        <>
          <section className="fm-store-banner" aria-labelledby="farm-profile-name">
            <h1 id="farm-profile-name" className="fm-heading" style={{ overflowWrap: 'anywhere' }}>{profile.farmName}</h1>
          </section>
          <Stack component="section" aria-labelledby="farm-listings-heading" spacing={2}>
            <h2 id="farm-listings-heading" className="fm-section-title">Available listings</h2>
            {profile.listings.length ? (
              <ListingCards listings={profile.listings} showFarm={false} />
            ) : (
              <div className="fm-empty-state">
                <Typography>This farm has no available listings.</Typography>
              </div>
            )}
          </Stack>
        </>
      )}
    </Stack>
  );
}
