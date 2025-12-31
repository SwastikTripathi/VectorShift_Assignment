import { IntegrationForm } from './integration-form';
import { Box, CssBaseline } from '@mui/material';

function App() {
  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc', // Modern off-white/blue background
      py: 6 
    }}>
      <CssBaseline />
      <IntegrationForm />
    </Box>
  );
}

export default App;