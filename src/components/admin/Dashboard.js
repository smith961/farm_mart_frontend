import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Pagination, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../../services/api';

const metrics = [
  ['accounts', 'Accounts'], ['farms', 'Farms'], ['published', 'Published listings'], ['hidden', 'Hidden listings'],
];

export default function AdminDashboard() {
  const [section, setSection] = useState('listings');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [access, setAccess] = useState(null);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/admin/dashboard', { params: { section, page }, signal: controller.signal })
      .then(({ data: response }) => {
        if (controller.signal.aborted) return;
        if (!response?.counts || !Array.isArray(response.rows)) {
          setLoadError('The admin API is unavailable. Try again after the backend is deployed.');
          return;
        }
        const lastPage = Math.max(1, Math.ceil(response.total / response.pageSize));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setAccess('granted');
        setData(response);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401 || error.response?.status === 403) {
          setAccess(error.response.status === 401 ? 'sign-in' : 'denied');
          setData(null);
          setNotice('');
          return;
        }
        setLoadError(errorMessage(error, 'The dashboard could not be loaded.'));
      });
    return () => controller.abort();
  }, [section, page, revision]);

  function reload() {
    setLoadError('');
    setData(null);
    setRevision((current) => current + 1);
  }

  async function signIn(event) {
    event.preventDefault();
    setPending(true);
    setActionError('');
    try {
      await api.post('/session', Object.fromEntries(new FormData(event.currentTarget)));
      setAccess(null);
      reload();
    } catch (error) {
      setActionError(errorMessage(error, 'Sign-in failed. Try again.'));
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    setPending(true);
    setActionError('');
    try {
      await api.delete('/session');
      setData(null);
      setNotice('');
      setLoadError('');
      setAccess('sign-in');
    } catch (error) {
      setActionError(errorMessage(error, 'Sign-out failed. Try again.'));
    } finally {
      setPending(false);
    }
  }

  async function changeVisibility() {
    const hidden = !selected.hidden;
    setPending(true);
    setNotice('');
    setActionError('');
    try {
      await api.patch(`/admin/listings/${selected.id}`, { hidden });
      setNotice(hidden ? 'Listing hidden from the Store.' : 'Listing restored to the Store.');
      reload();
    } catch (error) {
      if ([401, 403, 404].includes(error.response?.status)) reload();
      setActionError(errorMessage(error, 'Listing visibility could not be changed.'));
    } finally {
      setSelected(null);
      setPending(false);
    }
  }

  const showListings = section === 'listings';

  return (
    <Stack className="fm-wrap fm-page" spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'start', sm: 'center' }}
        justifyContent="space-between" spacing={2}>
        <h1 className="fm-heading">Super admin dashboard</h1>
        {(access === 'granted' || access === 'denied') && (
          <Button variant="outlined" disabled={pending || (access === 'granted' && !data && !loadError)}
            onClick={signOut}>Sign out</Button>
        )}
      </Stack>
      {actionError && <Alert severity="error">{actionError}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}
      {access === 'sign-in' && (
        <Stack component="form" spacing={2} onSubmit={signIn} sx={{ maxWidth: 420 }}>
          <TextField name="email" label="Email" type="email" autoComplete="email" required />
          <TextField name="password" label="Password" type="password" autoComplete="current-password" required />
          <Button type="submit" variant="contained" disabled={pending}>Sign in</Button>
        </Stack>
      )}
      {access === 'denied' && <Alert severity="warning">This account does not have super admin access.</Alert>}
      {loadError && (
        <Alert severity="error" action={<Button color="inherit" onClick={reload}>Retry</Button>}>{loadError}</Alert>
      )}
      {(!data && !loadError && (access === null || access === 'granted')) && (
        <CircularProgress aria-label="Loading super admin dashboard" />
      )}
      {data && access === 'granted' && (
        <>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' } }}>
            {metrics.map(([key, label]) => (
              <Paper key={key} variant="outlined" sx={{ p: 2 }}>
                <Typography variant="body2" color="text.secondary">{label}</Typography>
                <Typography variant="h4" component="p">{data.counts[key].toLocaleString()}</Typography>
              </Paper>
            ))}
          </Box>
          <Stack component="section" aria-label="Marketplace management" spacing={2}>
            <Stack direction="row" spacing={1}>
              {['listings', 'accounts'].map((value) => (
                <Button key={value} aria-pressed={section === value} disabled={pending}
                  variant={section === value ? 'contained' : 'outlined'} onClick={() => {
                    if (section === value) return;
                    setData(null);
                    setPage(1);
                    setSection(value);
                  }}>
                  {value === 'listings' ? 'Listings' : 'Accounts'}
                </Button>
              ))}
            </Stack>
            {data.rows.length > 0 ? (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small" aria-label={showListings ? 'Marketplace listings' : 'Marketplace accounts'}>
                  <TableHead><TableRow>
                    <TableCell>{showListings ? 'Listing' : 'Email'}</TableCell>
                    <TableCell>Farm</TableCell>
                    <TableCell>{showListings ? 'Visibility' : 'Access'}</TableCell>
                    {showListings && <TableCell align="right">Moderation</TableCell>}
                  </TableRow></TableHead>
                  <TableBody>
                    {data.rows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell component="th" scope="row" sx={{ overflowWrap: 'anywhere', minWidth: 120 }}>
                          {showListings ? (
                            <>
                              {row.hidden ? row.name : <Link to={`/store/${row.id}`}>{row.name}</Link>}
                              <Typography variant="body2" color="text.secondary">{row.location}</Typography>
                            </>
                          ) : row.email}
                        </TableCell>
                        <TableCell sx={{ overflowWrap: 'anywhere' }}>{row.farmName || 'No farm profile'}</TableCell>
                        <TableCell>{showListings ? (
                          <Chip label={row.hidden ? 'Hidden' : 'Published'} size="small" color={row.hidden ? 'default' : 'success'} />
                        ) : row.superAdmin ? 'Super admin' : 'Standard account'}</TableCell>
                        {showListings && <TableCell align="right">
                          <Button size="small" disabled={pending} onClick={() => setSelected(row)}>
                            {row.hidden ? 'Restore' : 'Hide'}
                          </Button>
                        </TableCell>}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : <Typography color="text.secondary">{showListings ? 'No listings yet.' : 'No accounts found.'}</Typography>}
            {data.total > data.pageSize && (
              <Pagination count={Math.ceil(data.total / data.pageSize)} page={page} disabled={pending}
                onChange={(_event, value) => { setData(null); setPage(value); }} />
            )}
          </Stack>
        </>
      )}
      {selected && (
        <Dialog open onClose={() => !pending && setSelected(null)} aria-labelledby="moderate-title">
          <DialogTitle id="moderate-title">{selected.hidden ? 'Restore listing?' : 'Hide listing?'}</DialogTitle>
          <DialogContent>
            {selected.hidden ? `${selected.name} will be visible in the Store.` : `${selected.name} will be removed from public view.`}
          </DialogContent>
          <DialogActions>
            <Button disabled={pending} onClick={() => setSelected(null)}>Cancel</Button>
            <Button disabled={pending} onClick={changeVisibility}>{selected.hidden ? 'Restore listing' : 'Hide listing'}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Stack>
  );
}
