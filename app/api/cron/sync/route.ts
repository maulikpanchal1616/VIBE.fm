import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '../../../../lib/supabase';
import { getRefreshedUserAccessToken, resilientSpotifyFetch } from '../../../../services/spotify';
import { computeAdvancedAnalytics } from '../../../../services/analytics';

export async function GET(request: NextRequest) {
  // 1. Verify Cron Request Authorization Signature
  const authHeader = request.headers.get('Authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized signature.' }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();

  try {
    // 2. Fetch all registered users
    const { data: users, error: dbError } = await supabase
      .from('spotify_credentials')
      .select('user_id, spotify_id');

    if (dbError || !users) {
      throw new Error(`Failed to read credentials table: ${dbError?.message}`);
    }

    console.log(`[Cron Background Sync] Syncing ${users.length} active listeners...`);
    const results = [];

    // 3. Process background ledger sync for each user
    for (const user of users) {
      try {
        const userId = user.user_id;
        
        // Refresh & Decrypt Access Token
        const accessToken = await getRefreshedUserAccessToken(userId);

        // Query recently played history (upto 50 tracks)
        const recentRes = await resilientSpotifyFetch('/me/player/recently-played?limit=50', accessToken);
        if (!recentRes.ok) throw new Error(`Fetch recently played failed: ${recentRes.statusText}`);
        const recentData = await recentRes.json();

        const historyEntries = recentData.items.map((item: any) => ({
          user_id: userId,
          track_id: item.track.id,
          track_name: item.track.name,
          artist_names: item.track.artists.map((a: any) => a.name),
          played_at: item.played_at
        }));

        // Bulk upsert new entries into listening_history (on_conflict do nothing)
        if (historyEntries.length > 0) {
          const { error: upsertError } = await supabase
            .from('listening_history')
            .upsert(historyEntries, { onConflict: 'user_id, track_id, played_at' });

          if (upsertError) {
            console.error(`[Cron Sync] Upsert failed for user ${userId}:`, upsertError);
          }
        }

        // Fetch top artists to compile metadata
        const topArtistsRes = await resilientSpotifyFetch('/me/top/artists?limit=15', accessToken);
        const topArtistsData = topArtistsRes.ok ? await topArtistsRes.json() : { items: [] };
        const artistMeta: { [name: string]: any } = {};
        topArtistsData.items.forEach((art: any) => {
          artistMeta[art.name] = { image: art.images?.[0]?.url || '', genres: art.genres || [] };
        });

        // Recompute user dashboard cache parameters
        // Merge recently played lists
        const formattedHistory = recentData.items.map((item: any) => ({
          id: item.track.id,
          name: item.track.name,
          artists: item.track.artists.map((a: any) => a.name),
          albumImage: item.track.album.images?.[0]?.url || '',
          durationMs: item.track.duration_ms,
          playedAt: item.played_at,
          features: { energy: 0.6, danceability: 0.6, valence: 0.5, acousticness: 0.2, tempo: 120 }
        }));

        const profileRes = await resilientSpotifyFetch('/me', accessToken);
        const profileDetails = profileRes.ok ? await profileRes.json() : { display_name: 'Vibe Listener', images: [] };

        const freshComputed = computeAdvancedAnalytics(
          profileDetails.display_name,
          profileDetails.images?.[0]?.url || '',
          formattedHistory,
          artistMeta
        );

        // Update analytics cache table
        const expiresAt = new Date(Date.now() + 6 * 3600 * 1000).toISOString(); // Cache expires in 6 hours for background sync
        await supabase
          .from('analytics_cache')
          .upsert({
            user_id: userId,
            cached_data: freshComputed,
            computed_at: new Date().toISOString(),
            expires_at: expiresAt
          });

        results.push({ userId, status: 'success' });
      } catch (userErr: any) {
        console.error(`[Cron Sync] Failed for user ${user.user_id}:`, userErr.message);
        results.push({ userId: user.user_id, status: 'error', error: userErr.message });
      }
    }

    return NextResponse.json({ success: true, processed: results });
  } catch (error: any) {
    console.error('[Cron API Error]', error);
    return NextResponse.json({ error: 'Background sync sequence failed', details: error.message }, { status: 500 });
  }
}
