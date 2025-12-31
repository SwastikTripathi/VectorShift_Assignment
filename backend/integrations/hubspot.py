import json
import secrets
from fastapi import Request, HTTPException
from fastapi.responses import HTMLResponse
import httpx
import asyncio
import base64
import requests
from integrations.integration_item import IntegrationItem
from redis_client import add_key_value_redis, get_value_redis, delete_key_redis

CLIENT_ID = '68d745e9-f10b-458b-bfd6-4c1cf1c5cffd'
CLIENT_SECRET = 'b1a3e01b-197e-488a-b3b6-5ae56da6a3e1'

REDIRECT_URI = 'http://localhost:8000/integrations/hubspot/oauth2callback'

async def authorize_hubspot(user_id, org_id):
    state_data = {
        'state': secrets.token_urlsafe(32),
        'user_id': user_id,
        'org_id': org_id
    }
    encoded_state = base64.urlsafe_b64encode(json.dumps(state_data).encode('utf-8')).decode('utf-8')
    await add_key_value_redis(f'hubspot_state:{org_id}:{user_id}', json.dumps(state_data), expire=600)

    scopes = "crm.objects.contacts.read crm.objects.companies.read"
    auth_url = f'https://app.hubspot.com/oauth/authorize?client_id={CLIENT_ID}&redirect_uri={REDIRECT_URI}&scope={scopes}&state={encoded_state}'
    return auth_url

async def oauth2callback_hubspot(request: Request):
    if request.query_params.get('error'):
        raise HTTPException(status_code=400, detail=request.query_params.get('error_description'))
    
    code = request.query_params.get('code')
    encoded_state = request.query_params.get('state')
    state_data = json.loads(base64.urlsafe_b64decode(encoded_state).decode('utf-8'))

    user_id = state_data.get('user_id')
    org_id = state_data.get('org_id')

    saved_state = await get_value_redis(f'hubspot_state:{org_id}:{user_id}')
    if not saved_state:
        raise HTTPException(status_code=400, detail='State not found or expired.')

    async with httpx.AsyncClient() as client:
        response = await client.post(
            'https://api.hubapi.com/oauth/v1/token',
            data={
                'grant_type': 'authorization_code',
                'client_id': CLIENT_ID,
                'client_secret': CLIENT_SECRET,
                'redirect_uri': REDIRECT_URI,
                'code': code,
            },
            headers={'Content-Type': 'application/x-www-form-urlencoded'}
        )

    await asyncio.gather(
        add_key_value_redis(f'hubspot_credentials:{org_id}:{user_id}', json.dumps(response.json()), expire=600),
        delete_key_redis(f'hubspot_state:{org_id}:{user_id}')
    )

    return HTMLResponse(content="<html><script>window.close();</script></html>")

async def get_hubspot_credentials(user_id, org_id):
    credentials = await get_value_redis(f'hubspot_credentials:{org_id}:{user_id}')
    if not credentials:
        raise HTTPException(status_code=400, detail='No credentials found.')
    
    creds_json = json.loads(credentials)
    await delete_key_redis(f'hubspot_credentials:{org_id}:{user_id}')
    return creds_json

async def get_items_hubspot(credentials):
    creds = json.loads(credentials)
    access_token = creds.get('access_token')
    
    items = []
    headers = {'Authorization': f'Bearer {access_token}'}
    response = requests.get('https://api.hubapi.com/crm/v3/objects/contacts', headers=headers)
    
    if response.status_code == 200:
        results = response.json().get('results', [])
        for contact in results:
            name = f"{contact['properties'].get('firstname', '')} {contact['properties'].get('lastname', '')}".strip()
            items.append(IntegrationItem(
                id=contact['id'],
                name=name or "Unnamed Contact",
                type='Contact'
            ))
    
    return items