import { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    Typography
} from '@mui/material';
import axios from 'axios';

const endpointMapping = {
    'Notion': 'notion',
    'Airtable': 'airtable',
    'HubSpot': 'hubspot',
};

export const DataForm = ({ integrationType, credentials }) => {
    const [loadedData, setLoadedData] = useState(null);
    const endpoint = endpointMapping[integrationType];

    const handleLoad = async () => {
        try {
            const formData = new FormData();
            formData.append('credentials', JSON.stringify(credentials));
            const response = await axios.post(`http://localhost:8000/integrations/${endpoint}/load`, formData);
            setLoadedData(JSON.stringify(response.data, null, 2));
        } catch (e) {
            alert(e?.response?.data?.detail);
        }
    }

    return (
        <Box display='flex' flexDirection='column' width='100%' sx={{ mt: 2 }}>
            <Typography variant="caption" sx={{ ml: 1, mb: 0.5, fontWeight: 'bold', color: '#718096', textAlign: 'left' }}>
                RESPONSE INSPECTOR
            </Typography>
            <TextField
                value={loadedData || ''}
                placeholder='// Click "Load Data" to see results...'
                sx={{ 
                    '& .MuiInputBase-root': {
                        fontFamily: "'Fira Code', monospace",
                        fontSize: '0.85rem',
                        bgcolor: '#f8fafc', 
                        color: '#000000',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: '#000000',
                        },
                        '& fieldset': { border: 'none' }
                    }
                }}
                InputLabelProps={{ shrink: true }}
                disabled
                multiline
                rows={18}
                fullWidth
            />
            
            <Box display='flex' gap={2} sx={{ mt: 3 }}>
                <Button
                    onClick={handleLoad}
                    variant='contained'
                    fullWidth
                    sx={{ 
                        py: 1.5, 
                        textTransform: 'none', 
                        fontWeight: '600',
                        borderRadius: '8px',
                        boxShadow: 'none'
                    }}
                >
                    Load Data
                </Button>
                <Button
                    onClick={() => setLoadedData(null)}
                    variant='outlined'
                    fullWidth
                    sx={{ 
                        py: 1.5, 
                        textTransform: 'none', 
                        fontWeight: '600',
                        borderRadius: '8px',
                        color: '#64748b',
                        borderColor: '#cbd5e0'
                    }}
                >
                    Clear
                </Button>
            </Box>
        </Box>
    );
}