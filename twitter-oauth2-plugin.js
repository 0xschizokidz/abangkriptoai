// Twitter OAuth 2.0 Plugin Integration
import { TwitterApi } from 'twitter-api-v2';
import dotenv from 'dotenv';

// Initialize dotenv
dotenv.config();

/**
 * Creates a Twitter client using OAuth 2.0 credentials
 * This can be used alongside the existing OAuth 1.0a implementation
 * 
 * @returns {TwitterApi} Twitter API client
 */
export function createTwitterOAuth2Client() {
  // Check if OAuth 2.0 access token is available
  if (!process.env.TWITTER_OAUTH2_ACCESS_TOKEN) {
    throw new Error('Twitter OAuth 2.0 access token not found in environment variables');
  }
  
  // Create client with OAuth 2.0 bearer token
  const client = new TwitterApi(process.env.TWITTER_OAUTH2_ACCESS_TOKEN);
  
  return client;
}

/**
 * Posts a tweet using OAuth 2.0 credentials
 * 
 * @param {string} text - The text content of the tweet
 * @returns {Promise<Object>} - The tweet data response
 */
export async function postTweetWithOAuth2(text) {
  try {
    // Create Twitter client
    const client = createTwitterOAuth2Client();
    
    // Check if in dry run mode
    if (process.env.TWITTER_DRY_RUN === 'true') {
      console.log('[DRY RUN] Would post tweet:', text);
      return { id: 'dry-run-tweet-id', text };
    }
    
    // Post the tweet
    const response = await client.v2.tweet(text);
    return response.data;
  } catch (error) {
    console.error('Error posting tweet with OAuth 2.0:', error);
    throw error;
  }
}

/**
 * Gets the authenticated user's information using OAuth 2.0
 * 
 * @returns {Promise<Object>} - The user data
 */
export async function getUserInfoWithOAuth2() {
  try {
    // Create Twitter client
    const client = createTwitterOAuth2Client();
    
    // Get user information
    const response = await client.v2.me();
    return response.data;
  } catch (error) {
    console.error('Error getting user info with OAuth 2.0:', error);
    throw error;
  }
}

/**
 * Refreshes the OAuth 2.0 access token using the refresh token
 * 
 * @returns {Promise<Object>} - The new token data
 */
export async function refreshOAuth2Token() {
  try {
    // Check if refresh token is available
    if (!process.env.TWITTER_OAUTH2_REFRESH_TOKEN) {
      throw new Error('Twitter OAuth 2.0 refresh token not found in environment variables');
    }
    
    // Check if client ID is available
    if (!process.env.TWITTER_CLIENT_ID) {
      throw new Error('Twitter OAuth 2.0 client ID not found in environment variables');
    }
    
    // Create form data for token refresh
    const params = new URLSearchParams();
    params.append('refresh_token', process.env.TWITTER_OAUTH2_REFRESH_TOKEN);
    params.append('grant_type', 'refresh_token');
    params.append('client_id', process.env.TWITTER_CLIENT_ID);
    
    // Make request to refresh token
    const axios = (await import('axios')).default;
    const response = await axios({
      method: 'post',
      url: 'https://api.twitter.com/2/oauth2/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });
    
    // Update environment variables with new tokens
    process.env.TWITTER_OAUTH2_ACCESS_TOKEN = response.data.access_token;
    if (response.data.refresh_token) {
      process.env.TWITTER_OAUTH2_REFRESH_TOKEN = response.data.refresh_token;
    }
    
    return response.data;
  } catch (error) {
    console.error('Error refreshing OAuth 2.0 token:', error);
    throw error;
  }
}