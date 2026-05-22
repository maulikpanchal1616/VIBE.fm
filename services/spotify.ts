import { createSupabaseAdminClient } from '../lib/supabase';
import { decryptText } from '../lib/crypto';

interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

// Utility delay function
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Resilient fetching utility for Spotify Web API.
 * Automatically handles 429 rate limit retry windows and implements 5xx exponential backoff.
 */
export async function resilientSpotifyFetch(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {},
  retries = 3,
  delay = 500
): Promise<Response> {
  const url = endpoint.startsWith('http') ? endpoint : `https://api.spotify.com/v1${endpoint}`;
  
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${accessToken}`);
  headers.set('Content-Type', 'application/json');
  
  const reqOptions: RequestInit = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, reqOptions);

    if (!response.ok) {
      try {
        const debugResponse = response.clone();
        const errText = await debugResponse.text();
        console.error(JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'error',
          message: `[Spotify Web API Error] ${response.status} returned on ${endpoint}`,
          status: response.status,
          statusText: response.statusText,
          endpoint,
          responsePayload: errText,
          authHeaderSnippet: reqOptions.headers ? (reqOptions.headers as Headers).get('Authorization')?.slice(0, 15) : 'none'
        }));
      } catch (logErr) {
        // fallback
      }
    }

    // 1. Handle Rate Limiting (429)
    if (response.status === 429) {
      const retryAfterSeconds = parseInt(response.headers.get('Retry-After') || '3', 10);
      console.warn(`[Spotify API] Rate limited (429). Retrying after ${retryAfterSeconds}s...`);
      await sleep(retryAfterSeconds * 1000);
      return resilientSpotifyFetch(endpoint, accessToken, options, retries, delay);
    }

    // 2. Handle Transient Server Errors (5xx) with Exponential Backoff
    if (response.status >= 500 && retries > 0) {
      const jitter = Math.random() * 200;
      const backoffDelay = delay * 2 + jitter;
      console.warn(`[Spotify API] Server error (${response.status}). Retrying in ${Math.round(backoffDelay)}ms...`);
      await sleep(backoffDelay);
      return resilientSpotifyFetch(endpoint, accessToken, options, retries - 1, delay * 2);
    }

    return response;
  } catch (error) {
    if (retries > 0) {
      const jitter = Math.random() * 200;
      const backoffDelay = delay * 2 + jitter;
      console.error(`[Spotify API] Network failure. Retrying in ${Math.round(backoffDelay)}ms...`, error);
      await sleep(backoffDelay);
      return resilientSpotifyFetch(endpoint, accessToken, options, retries - 1, delay * 2);
    }
    throw error;
  }
}

/**
 * Exchange an authorized code for Access + Refresh Tokens (Server-only).
 */
export async function exchangeSpotifyCode(code: string): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000';
  const redirectUri = `${siteUrl.replace(/\/$/, '')}/api/auth/callback`;

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: '[Spotify Token Exchange] Initiating request',
    clientId,
    redirectUri,
    hasClientSecret: !!clientSecret,
    codeLength: code?.length
  }));

  if (!clientId || !clientSecret) {
    throw new Error('Spotify environment variables are not fully configured.');
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('[Spotify Token Exchange Error]', {
      statusCode: response.status,
      statusText: response.statusText,
      body: errorBody
    });
    throw new Error(`Spotify token exchange failed: ${response.statusText} (${errorBody})`);
  }

  const data: SpotifyTokenResponse = await response.json();
  
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: '[Spotify Token Exchange] Success',
    grantedScopes: data.scope,
    tokenType: data.token_type,
    expiresIn: data.expires_in,
    hasRefreshToken: !!(data as any).refresh_token
  }));

  return {
    accessToken: data.access_token,
    refreshToken: (data as any).refresh_token || '',
    expiresIn: data.expires_in
  };
}

/**
 * Refresh a Spotify Access Token using a secure Server-Side call.
 */
export async function refreshSpotifyToken(refreshToken: string): Promise<{ accessToken: string; expiresIn: number }> {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Spotify client variables are not fully configured.');
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to refresh Spotify token: ${response.statusText} - ${errText}`);
  }

  const data: SpotifyTokenResponse = await response.json();
  return {
    accessToken: data.access_token,
    expiresIn: data.expires_in
  };
}

/**
 * High-level helper that handles the silent refresh token lifecycle:
 * 1. Reads cached access token and check its expiry window.
 * 2. If valid, returns cached token immediately (0 network cost!).
 * 3. If expired, decrypts the refresh token and fetches a new access token.
 * 4. Stores the new access token in Supabase to recover next sessions silently.
 */
export async function getRefreshedUserAccessToken(userId: string): Promise<string> {
  const supabase = createSupabaseAdminClient();

  const { data: credentials, error } = await supabase
    .from('spotify_credentials')
    .select('encrypted_refresh_token, token_iv, access_token, access_token_expires_at')
    .eq('user_id', userId)
    .single();

  if (error || !credentials) {
    throw new Error(`No Spotify credentials connected for user ID: ${userId}`);
  }

  // Silent Refresh check: If access token exists and has >2 minutes remaining, return it!
  if (credentials.access_token && credentials.access_token_expires_at) {
    const expiryTime = new Date(credentials.access_token_expires_at).getTime();
    // 2-minute safety margin
    if (Date.now() < expiryTime - 120 * 1000) {
      console.log(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        message: '[Spotify Token Lifecycle] Silent Refresh cache hit',
        userId,
        expiresInSeconds: Math.round((expiryTime - Date.now()) / 1000)
      }));
      return credentials.access_token;
    }
  }

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: '[Spotify Token Lifecycle] Token expired or missing. Initializing recovery refresh.',
    userId
  }));

  const [encryptedText, authTag] = credentials.encrypted_refresh_token.split(':');
  if (!encryptedText || !authTag) {
    throw new Error('Malformed encrypted refresh token payload.');
  }

  // Decrypt refresh token
  const refreshToken = decryptText(encryptedText, credentials.token_iv, authTag);

  // Expired token recovery with fallback
  try {
    const { accessToken, expiresIn } = await refreshSpotifyToken(refreshToken);
    const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    // Cache updated token inside credentials silently
    await supabase
      .from('spotify_credentials')
      .update({
        access_token: accessToken,
        access_token_expires_at: expiresAt,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    return accessToken;
  } catch (refreshErr: any) {
    console.error('[Spotify Token Recovery Failed]', refreshErr);
    throw new Error(`Failed to recover Spotify token: ${refreshErr.message}`);
  }
}

/**
 * Safely fetches audio-features in batched chunks of maximum 100 IDs.
 * Bypasses Spotify limit constraints and protects against rate spikes.
 */
export async function fetchAudioFeaturesBatched(
  trackIds: string[],
  accessToken: string
): Promise<{ [id: string]: any }> {
  const result: { [id: string]: any } = {};
  if (trackIds.length === 0) return result;

  const chunkSize = 100;
  for (let i = 0; i < trackIds.length; i += chunkSize) {
    const chunk = trackIds.slice(i, i + chunkSize);
    const idsString = chunk.join(',');
    
    try {
      const res = await resilientSpotifyFetch(`/audio-features?ids=${idsString}`, accessToken);
      if (res.ok) {
        const data = await res.json();
        if (data.audio_features) {
          data.audio_features.forEach((feat: any) => {
            if (feat && feat.id) {
              result[feat.id] = feat;
            }
          });
        }
      }
    } catch (err) {
      console.error('[Audio Features Batch Chunk Failed]', err);
    }

    if (trackIds.length > chunkSize) {
      await sleep(100); // small throttle defer
    }
  }
  return result;
}
