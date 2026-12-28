import { Button, Paper, Stack, Typography } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import { Link } from 'react-router-dom';

export default function ContactUs() {
  return (
    <div className="fm-wrap fm-page">
      <h1 className="fm-heading">Contact FarmMart</h1>
      <Typography sx={{ mt: 2, mb: 3 }} color="text.secondary">
        For questions about a product, use the farmer’s contact details on the listing.
      </Typography>
      <Stack component={Paper} variant="outlined" spacing={2} alignItems="start"
        sx={{ maxWidth: 560, p: { xs: 2.5, sm: 4 } }}>
        <h2 className="fm-section-title">Marketplace support</h2>
        <Typography color="text.secondary">Lagos, Nigeria</Typography>
        <Button component="a" href="mailto:farmmart@moringa.com" variant="contained"
          startIcon={<EmailOutlinedIcon />}>Email FarmMart</Button>
        <Button component="a" href="tel:09011111111" variant="outlined"
          startIcon={<PhoneOutlinedIcon />}>Call 09011111111</Button>
      </Stack>
      <Button component={Link} to="/store" sx={{ mt: 2, px: 0 }}>Browse marketplace</Button>
    </div>
  );
}
