import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000';
  
  // Single source of truth callback generation
  const redirectUri = `${siteUrl.replace(/\/$/, '')}/api/auth/callback`;

  if (!clientId) {
    return NextResponse.json(
      { error: 'Spotify integration parameters are missing on server.' },
      { status: 500 }
    );
  }

  // 1. Generate secure random state token to prevent CSRF
  const state = crypto.randomBytes(16).toString('hex');

  // 2. Define Spotify permissions scopes
  const scopes = [
    'user-read-private',
    'user-read-email',
    'user-read-recently-played',
    'user-top-read'
  ].join(' ');

  // 3. Assemble authorizaton URL
  const spotifyAuthUrl = new URL('https://accounts.spotify.com/authorize');
  spotifyAuthUrl.searchParams.append('response_type', 'code');
  spotifyAuthUrl.searchParams.append('client_id', clientId);
  spotifyAuthUrl.searchParams.append('scope', scopes);
  spotifyAuthUrl.searchParams.append('redirect_uri', redirectUri);
  spotifyAuthUrl.searchParams.append('state', state);

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: '[OAuth Login Initiation] Generating authorize redirect parameters',
    clientId,
    redirectUri,
    stateToken: state,
    cookieDomain: '127.0.0.1'
  }));

  // 4. Set state cookie and redirect
  const response = NextResponse.redirect(spotifyAuthUrl.toString());
  
  response.cookies.set('spotify_auth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 300 // 5 minutes
  });

  return response;
}
