// Spotify OAuth 2.0 PKCE Flow Utility

const REDIRECT_URI = window.location.origin + '/';
const SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-read-recently-played',
  'user-top-read'
].join(' ');

export interface SpotifyTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
}

// Generate code verifier (random string)
function generateRandomString(length: number): string {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const values = window.crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], '');
}

// Hash verifier using SHA-256
async function sha256(plain: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
}

// Base64URL encode buffer
function base64urlencode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Redirect user to Spotify Login
export async function redirectToSpotifyAuth(clientId: string): Promise<void> {
  const codeVerifier = generateRandomString(64);
  window.localStorage.setItem('spotify_code_verifier', codeVerifier);
  window.localStorage.setItem('spotify_client_id', clientId);

  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64urlencode(hashed);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
  });

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// Fetch tokens using auth code
export async function fetchSpotifyTokens(code: string): Promise<SpotifyTokens> {
  const codeVerifier = window.localStorage.getItem('spotify_code_verifier') || '';
  const clientId = window.localStorage.getItem('spotify_client_id') || '';

  if (!codeVerifier || !clientId) {
    throw new Error('Missing code verifier or client ID');
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    }),
  });

  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error_description || 'Failed to exchange token');
  }

  const data = await response.json();
  const tokens: SpotifyTokens = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_in: data.expires_in,
    expires_at: Date.now() + data.expires_in * 1000,
  };

  saveTokens(tokens);
  return tokens;
}

// Refresh access token
export async function refreshSpotifyToken(): Promise<string> {
  const clientId = window.localStorage.getItem('spotify_client_id') || '';
  const refreshToken = window.localStorage.getItem('spotify_refresh_token') || '';

  if (!clientId || !refreshToken) {
    throw new Error('Missing client ID or refresh token');
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    logoutSpotify();
    throw new Error('Failed to refresh token');
  }

  const data = await response.json();
  const tokens: SpotifyTokens = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || refreshToken, // Spotify might not return a new refresh token
    expires_in: data.expires_in,
    expires_at: Date.now() + data.expires_in * 1000,
  };

  saveTokens(tokens);
  return tokens.access_token;
}

// Helper to save tokens in localStorage
function saveTokens(tokens: SpotifyTokens): void {
  window.localStorage.setItem('spotify_access_token', tokens.access_token);
  window.localStorage.setItem('spotify_refresh_token', tokens.refresh_token);
  window.localStorage.setItem('spotify_expires_at', tokens.expires_at.toString());
}

// Check if user is authenticated and refresh if expired
export async function getValidAccessToken(): Promise<string | null> {
  const token = window.localStorage.getItem('spotify_access_token');
  const expiresAt = window.localStorage.getItem('spotify_expires_at');

  if (!token || !expiresAt) {
    return null;
  }

  if (Date.now() > parseInt(expiresAt, 10) - 60000) {
    // Expires in less than a minute, trigger refresh
    try {
      return await refreshSpotifyToken();
    } catch (e) {
      console.error('Error refreshing token:', e);
      return null;
    }
  }

  return token;
}

// Logout & clear data
export function logoutSpotify(): void {
  window.localStorage.removeItem('spotify_access_token');
  window.localStorage.removeItem('spotify_refresh_token');
  window.localStorage.removeItem('spotify_expires_at');
  window.localStorage.removeItem('spotify_code_verifier');
  // We keep spotify_client_id in storage so they don't have to retype it
}
