import { useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LinkIcon from '@mui/icons-material/Link';
import { Link, useParams } from 'react-router-dom';
import ListingDetailContent from '../components/customer/ListingDetailContent';
import api, { errorMessage } from '../services/api';

export default function ListingDetail() {
  const { listingId } = useParams();
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState('');
  const [retry, setRetry] = useState(0);
  const current = result?.id === listingId ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    api.get('/listings/' + encodeURIComponent(listingId), { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ id: listingId, listing: data });
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setResult({
          id: listingId,
          error: errorMessage(requestError, 'This listing could not be loaded.'),
          missing: requestError.response?.status === 404,
        });
      });
    return () => controller.abort();
  }, [listingId, retry]);

  async function copyLink() {
    const url = new URL('/store/' + listingId, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Listing link copied.');
    } catch {
      setNotice('Copy the listing link from the address bar.');
    }
  }

  return (
    <Stack className="fm-wrap fm-page" spacing={3}>
      <Stack direction="row" justifyContent="space-between" spacing={1}>
        <Button component={Link} to="/store" startIcon={<ArrowBackIcon />}>Back to Store</Button>
        {current?.listing && <Button variant="outlined" startIcon={<LinkIcon />} onClick={copyLink}>Copy link</Button>}
      </Stack>
      {notice && <Alert severity="info" onClose={() => setNotice('')}>{notice}</Alert>}
      {!current ? <CircularProgress aria-label="Loading listing" /> : current.error ? (
        <Alert severity="error" action={!current.missing && (
          <Button color="inherit" onClick={() => {
            setResult(null);
            setRetry((count) => count + 1);
          }}>Retry</Button>
        )}>{current.error}</Alert>
      ) : (
        <ListingDetailContent key={listingId} listing={current.listing} />
      )}
    </Stack>
  );
}
