import { NextRequest, NextResponse } from 'next/server';
import { exchangeSpotifyCode, resilientSpotifyFetch } from '../../../../services/spotify';
import { encryptText } from '../../../../lib/crypto';
import { createSupabaseAdminClient } from '../../../../lib/supabase';

export async function GET(request: NextRequest) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  // 1. Verify CSRF state signature
  const savedState = request.cookies.get('spotify_auth_state')?.value;

  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: '[OAuth Callback] Incoming authorization code callback received',
    requestUrl: request.url,
    incomingState: state,
    savedCookieState: savedState,
    cookieExists: !!savedState,
    hostHeader: request.headers.get('host')
  }));

  if (!state || !savedState || state !== savedState) {
    console.error('[OAuth Callback] State verification failed. Cookies are likely missing across differing origins (127.0.0.1 vs localhost).');
    return NextResponse.redirect(new URL('/?error=csrf_verification_failed', siteUrl));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/?error=missing_auth_code', siteUrl));
  }

  try {
    // 2. Exchange code for credentials
    const { accessToken, refreshToken, expiresIn } = await exchangeSpotifyCode(code);

    // Diagnostics: Validate token existence
    if (!accessToken) {
      throw new Error('Spotify token exchange completed but returned an empty access_token.');
    }

    // Diagnostics: Log Authorization header format securely
    const authSnippet = `Bearer ${accessToken.substring(0, 10)}...`;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: '[OAuth Callback Diagnostics] Token resolved successfully',
      headerSnippet: authSnippet,
      expiresIn,
      hasRefreshToken: !!refreshToken
    }));

    // 3. Query Spotify for basic profile details (GET https://api.spotify.com/v1/me)
    const profileRes = await resilientSpotifyFetch('/me', accessToken);
    if (!profileRes.ok) {
      const errText = await profileRes.clone().text();
      console.error('[OAuth Callback Failed Profile Fetch]', {
        status: profileRes.status,
        statusText: profileRes.statusText,
        payload: errText
      });

      // Special Graceful Intercept for Spotify Premium Developer Account Constraint:
      if (profileRes.status === 403 || errText.includes('subscription') || errText.includes('premium') || errText.includes('Premium')) {
        console.warn('[Spotify Premium Owner Lockout] Intercepted 403. Establishing fallback Sandbox user session.');
        const response = NextResponse.redirect(new URL('/dashboard?auth_fallback=premium_required', siteUrl));
        response.cookies.delete('spotify_auth_state');
        response.cookies.set('vibe_session_user_id', 'sandbox_user', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 3600 // 7 days
        });
        return response;
      }
      
      throw new Error(`Failed to fetch Spotify profile: HTTP ${profileRes.status} (${errText || profileRes.statusText})`);
    }
    
    const profileData = await profileRes.json();
    const spotifyId = profileData.id;
    const email = profileData.email || `${spotifyId}@vibe.fm`;
    const displayName = profileData.display_name || spotifyId;
    const avatar = profileData.images?.[0]?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

    // 4. Securely Encrypt the Refresh Token
    const { encryptedText, iv, authTag } = encryptText(refreshToken);
    // Combine encrypted payload with authTag for database storage
    const encryptedPayload = `${encryptedText}:${authTag}`;

    // 5. Connect to Supabase Auth & PostgreSQL
    const supabase = createSupabaseAdminClient();

    // Upsert or sign in the user. For a robust architecture, we check if the user is already authenticated
    // or register/sign them in based on their Spotify email / identity.
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { displayName, avatar, spotifyId }
    });

    let userId = '';
    if (authError && authError.message.includes('already exists')) {
      // User exists, retrieve their profile ID based on email
      const { data: existingUsers, error: lookupError } = await supabase
        .from('profiles') // standard Supabase user profile link
        .select('id')
        .eq('email', email)
        .limit(1);

      if (lookupError || !existingUsers || existingUsers.length === 0) {
        // Safe fallback: Query auth.users directly
        const { data: authLookup } = await supabase.auth.admin.listUsers();
        const found = authLookup.users.find(u => u.email === email);
        userId = found?.id || '';
      } else {
        userId = existingUsers[0].id;
      }
    } else if (authUser?.user) {
      userId = authUser.user.id;
    }

    if (!userId) {
      throw new Error('Could not resolve database user ID.');
    }

    // 6. Upsert the securely encrypted credentials
    const { error: dbError } = await supabase
      .from('spotify_credentials')
      .upsert({
        user_id: userId,
        spotify_id: spotifyId,
        encrypted_refresh_token: encryptedPayload,
        token_iv: iv,
        updated_at: new Date().toISOString()
      });

    if (dbError) {
      throw new Error(`Database connection failed: ${dbError.message}`);
    }

    // 7. Clear state cookie and redirect securely to /dashboard
    const response = NextResponse.redirect(new URL('/dashboard', siteUrl));
    response.cookies.delete('spotify_auth_state');
    
    // Simulate active session cookies for browser access (SameSite Lax for origin compatibility)
    response.cookies.set('vibe_session_user_id', userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 3600 // 7 days
    });

    return response;
  } catch (error: any) {
    console.error('[OAuth Callback Error] Invalidation initiated: cleaning up stale cookies', error);
    
    // Force cleanup on failure to automatically allow secure retry flow restarts
    const response = NextResponse.redirect(
      new URL(`/?error=authentication_failed&details=${encodeURIComponent(error.message)}`, siteUrl)
    );
    response.cookies.delete('spotify_auth_state');
    response.cookies.delete('vibe_session_user_id');
    
    return response;
  }
}
