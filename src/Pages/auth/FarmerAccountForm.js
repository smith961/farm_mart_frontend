import { useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../../services/api';
import '../../styles/account.css';

export default function FarmerAccountForm({ register = false }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api.post(register ? '/farmers' : '/session', values);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(errorMessage(requestError, 'The marketplace could not be reached. Try again.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fm-wrap fm-page">
      <section className="fm-account">
        <div className="fm-account-photo">
          <img src="/images/marketplace-hero.webp" alt="" />
          <p>Sell straight<br />from your farm.</p>
        </div>
        <Box component="form" onSubmit={handleSubmit} className="fm-account-form">
          <Stack spacing={2.25}>
            <div>
              <h1 className="fm-section-title">{register ? 'Register as a farmer' : 'Farmer login'}</h1>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {register ? 'Create an account to sell livestock and produce.' : 'Sign in to manage your farm listings.'}
              </Typography>
            </div>
            {error && <Alert severity="error">{error}</Alert>}
            {register && (
              <TextField name="farmName" label="Farm name" autoComplete="organization" required
                slotProps={{ htmlInput: { maxLength: 100 } }} />
            )}
            <TextField name="email" label="Email" type="email" autoComplete="email" required
              slotProps={{ htmlInput: { maxLength: 250 } }} />
            <TextField name="password" label="Password" type="password" required
              autoComplete={register ? 'new-password' : 'current-password'}
              helperText={register ? 'Use at least 8 characters.' : undefined}
              slotProps={{ htmlInput: { minLength: register ? 8 : undefined, maxLength: 128 } }} />
            <Button type="submit" variant="contained" disabled={pending}>
              {register ? 'Create farmer account' : 'Log in'}
            </Button>
            <Typography variant="body2" color="text.secondary">
              {register ? 'Already have an account? ' : 'New to FarmMart? '}
              <Link to={register ? '/login' : '/signup'}>{register ? 'Log in' : 'Register as a farmer'}</Link>
            </Typography>
          </Stack>
        </Box>
      </section>
    </div>
  );
}
