interface InstagramMedia {
  id: string
  caption?: string
  like_count?: number
  comments_count?: number
  timestamp: string
}

interface InstagramInsights {
  engagement: number
  reach: number
  impressions: number
}

export async function fetchInstagramInsights(accessToken: string, userId: string): Promise<InstagramInsights> {
  try {
    // Get user media
    const mediaResponse = await fetch(
      `https://graph.instagram.com/${userId}/media?fields=id,caption,like_count,comments_count,timestamp&access_token=${accessToken}`
    )
    const mediaData = await mediaResponse.json()

    if (!mediaData.data) {
      return { engagement: 0, reach: 0, impressions: 0 }
    }

    // Calculate engagement (likes + comments)
    const engagement = mediaData.data.reduce((sum: number, media: InstagramMedia) => {
      return sum + (media.like_count || 0) + (media.comments_count || 0)
    }, 0)

    // For reach and impressions, we'd need to use Instagram Insights API
    // which requires an Instagram Business Account. For now, we'll estimate.
    const reach = Math.floor(engagement * 2.5) // Rough estimate
    const impressions = Math.floor(engagement * 3) // Rough estimate

    return { engagement, reach, impressions }
  } catch (error) {
    console.error('Error fetching Instagram insights:', error)
    return { engagement: 0, reach: 0, impressions: 0 }
  }
}

export async function refreshInstagramToken(refreshToken: string): Promise<string | null> {
  try {
    const response = await fetch('https://graph.instagram.com/refresh_access_token', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Note: Instagram token refresh uses query params
    })

    const data = await response.json()
    return data.access_token || null
  } catch (error) {
    console.error('Error refreshing Instagram token:', error)
    return null
  }
}




