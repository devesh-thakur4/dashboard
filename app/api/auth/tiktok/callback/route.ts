import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const state = searchParams.get('state')

  if (error) {
    return NextResponse.redirect(new URL('/dashboard?error=tiktok_auth_failed', request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL('/dashboard?error=no_code', request.url))
  }

  // Verify state
  const cookieStore = await cookies()
  const storedState = cookieStore.get('tiktok_state')?.value
  const codeVerifier = cookieStore.get('tiktok_code_verifier')?.value

  if (!storedState || storedState !== state || !codeVerifier) {
    return NextResponse.redirect(new URL('/dashboard?error=invalid_state', request.url))
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Exchange code for access token
  const clientKey = process.env.TIKTOK_CLIENT_KEY
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET
  const redirectUri = process.env.TIKTOK_REDIRECT_URI || 'http://localhost:3000/api/auth/tiktok/callback'

  try {
    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_key: clientKey!,
        client_secret: clientSecret!,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
        code_verifier: codeVerifier, // Add PKCE code_verifier
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenData.data?.access_token) {
      console.error('TikTok token error:', tokenData)
      throw new Error('Failed to get access token')
    }

    // Get user info
    const userInfoResponse = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name',
      {
        headers: {
          'Authorization': `Bearer ${tokenData.data.access_token}`,
        },
      }
    )
    const userInfoData = await userInfoResponse.json()

    // Store in database
    const { error: dbError } = await supabase
      .from('social_accounts')
      .upsert({
        user_id: user.id,
        platform: 'tiktok',
        platform_user_id: userInfoData.data?.user?.open_id || '',
        username: userInfoData.data?.user?.display_name || null,
        access_token: tokenData.data.access_token,
        refresh_token: tokenData.data.refresh_token || null,
        token_expires_at: tokenData.data.expires_in
          ? new Date(Date.now() + tokenData.data.expires_in * 1000).toISOString()
          : null,
        is_active: true,
      }, {
        onConflict: 'user_id,platform'
      })

    if (dbError) {
      throw dbError
    }

    // Clear cookies
    const response = NextResponse.redirect(new URL('/dashboard?success=tiktok_connected', request.url))
    response.cookies.delete('tiktok_code_verifier')
    response.cookies.delete('tiktok_state')
    
    return response
  } catch (error) {
    console.error('TikTok callback error:', error)
    return NextResponse.redirect(new URL('/dashboard?error=tiktok_connection_failed', request.url))
  }
}

