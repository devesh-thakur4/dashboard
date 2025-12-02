interface TikTokVideo {
  video_id: string
  view_count?: number
  like_count?: number
  comment_count?: number
  share_count?: number
  create_time: number
}

interface TikTokInsights {
  engagement: number
  reach: number
  views: number
}

export async function fetchTikTokInsights(accessToken: string): Promise<TikTokInsights> {
  try {
    // Get user videos
    const videosResponse = await fetch(
      'https://open.tiktokapis.com/v2/video/list/?fields=video_id,view_count,like_count,comment_count,share_count,create_time',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    )

    const videosData = await videosResponse.json()

    if (!videosData.data?.videos) {
      return { engagement: 0, reach: 0, views: 0 }
    }

    const videos: TikTokVideo[] = videosData.data.videos

    // Calculate totals
    const views = videos.reduce((sum, video) => sum + (video.view_count || 0), 0)
    const likes = videos.reduce((sum, video) => sum + (video.like_count || 0), 0)
    const comments = videos.reduce((sum, video) => sum + (video.comment_count || 0), 0)
    const shares = videos.reduce((sum, video) => sum + (video.share_count || 0), 0)

    const engagement = likes + comments + shares
    const reach = Math.floor(views * 0.8) // Rough estimate

    return { engagement, reach, views }
  } catch (error) {
    console.error('Error fetching TikTok insights:', error)
    return { engagement: 0, reach: 0, views: 0 }
  }
}

export async function refreshTikTokToken(refreshToken: string, clientKey: string, clientSecret: string): Promise<string | null> {
  try {
    const response = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    })

    const data = await response.json()
    return data.data?.access_token || null
  } catch (error) {
    console.error('Error refreshing TikTok token:', error)
    return null
  }
}




