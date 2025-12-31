import { useState } from 'react';
import {
    Box,
    Autocomplete,
    TextField,
    Typography,
    Paper,
    Divider
} from '@mui/material';
import { AirtableIntegration } from './integrations/airtable';
import { NotionIntegration } from './integrations/notion';
import { DataForm } from './data-form';
import { HubSpotIntegration } from './integrations/hubspot';

const integrationMapping = {
    'Notion': NotionIntegration,
    'Airtable': AirtableIntegration,
    'HubSpot': HubSpotIntegration,
};

export const IntegrationForm = () => {
    const [integrationParams, setIntegrationParams] = useState({});
    const [user, setUser] = useState('TestUser');
    const [org, setOrg] = useState('TestOrg');
    const [currType, setCurrType] = useState(null);
    const CurrIntegration = integrationMapping[currType];

    return (
        <Box 
            display='flex' 
            justifyContent='center' 
            alignItems='center' 
            flexDirection='column' 
            sx={{ width: '100%', minHeight: '100vh', bgcolor: '#f1f5f9', py: 6 }}
        >
            <Paper elevation={4} sx={{ p: 5, borderRadius: 4, width: 600, bgcolor: 'white' }}>
                <Typography variant="h4" fontWeight="700" gutterBottom sx={{ color: '#0f172a', textAlign: 'center' }}>
                    VectorShift
                </Typography>
                <Typography variant="body1" sx={{ mb: 4, color: '#64748b', textAlign: 'center' }}>
                    Configure your credentials and sync integration data.
                </Typography>
                
                <Divider sx={{ mb: 4 }} />

                <Box display='flex' flexDirection='column' gap={3}>
                    <TextField
                        fullWidth
                        label="User ID"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                    />
                    <TextField
                        fullWidth
                        label="Organization ID"
                        value={org}
                        onChange={(e) => setOrg(e.target.value)}
                    />
                    <Autocomplete
                        id="integration-type"
                        options={Object.keys(integrationMapping)}
                        fullWidth
                        blurOnSelect // Forces the dropdown to close on selection
                        value={currType}
                        renderInput={(params) => <TextField {...params} label="Select Integration Type" />}
                        onChange={(e, value) => {
                            setCurrType(value);
                            setIntegrationParams({}); // Reset params for new selection
                        }}
                    />
                </Box>

                {currType && (
                    <Box sx={{ 
                        mt: 4, 
                        p: 3, 
                        borderRadius: 3, 
                        bgcolor: '#f8fafc', 
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'center' // Centers the Connect button
                    }}>
                        <CurrIntegration 
                            user={user} 
                            org={org} 
                            integrationParams={integrationParams} 
                            setIntegrationParams={setIntegrationParams} 
                        />
                    </Box>
                )}

                {integrationParams?.credentials && (
                    <Box sx={{ mt: 2 }}>
                        <DataForm 
                            integrationType={integrationParams?.type} 
                            credentials={integrationParams?.credentials} 
                        />
                    </Box>
                )}
            </Paper>
        </Box>
    );
}