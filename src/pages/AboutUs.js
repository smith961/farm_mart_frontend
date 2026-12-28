import { Button, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link } from 'react-router-dom';

export default function AboutUs() {
  return (
    <div className="fm-wrap fm-page">
      <section className="fm-store-banner" aria-labelledby="about-heading">
        <div>
          <p className="fm-eyebrow">How it works</p>
          <h1 id="about-heading" className="fm-heading">Meet at the farm</h1>
          <p>FarmMart gives buyers and farmers a place to find each other and arrange a sale directly.</p>
        </div>
      </section>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={3}>
        <Stack component={Paper} variant="outlined" spacing={2} alignItems="start" sx={{ p: { xs: 2.5, sm: 4 }, flex: 1 }}>
          <h2 className="fm-section-title">For buyers</h2>
          <Typography color="text.secondary">Find livestock and produce by product type, farm, or pickup area. Each listing shows the farmer’s price, available quantity, and contact details.</Typography>
          <Button component={Link} to="/store" variant="contained" endIcon={<ArrowForwardIcon />}>Browse marketplace</Button>
        </Stack>
        <Stack component={Paper} variant="outlined" spacing={2} alignItems="start" sx={{ p: { xs: 2.5, sm: 4 }, flex: 1 }}>
          <h2 className="fm-section-title">For farmers</h2>
          <Typography color="text.secondary">Create a farm profile and list livestock or produce with the price and public contact details you choose.</Typography>
          <Button component={Link} to="/dashboard" variant="outlined" endIcon={<ArrowForwardIcon />}>Start selling</Button>
        </Stack>
      </Stack>
    </div>
  );
}
