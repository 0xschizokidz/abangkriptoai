// Simple script to test tweeting with OAuth 1.0a
import { TwitterApi } from 'twitter-api-v2';
import dotenv from 'dotenv';
import fs from 'fs/promises';

// Initialize dotenv
dotenv.config();

// Check if we have OAuth 1.0a tokens
if (!process.env.TWITTER_API_KEY || !process.env.TWITTER_API_SECRET_KEY || 
    !process.env.TWITTER_ACCESS_TOKEN || !process.env.TWITTER_ACCESS_TOKEN_SECRET) {
  console.log('Missing OAuth 1.0a credentials in environment variables.');
  process.exit(1);
}

// Create tweet content
const tweetText = `Test tweet from AbangKriptoAI using OAuth 1.0a - ${new Date().toISOString()}`;

/**
 * Posts a tweet using OAuth 1.0a credentials
 * 
 * @param {string} text - The text content of the tweet
 * @returns {Promise<Object>} - The tweet data response
 */
async function postTweetWithOAuth1(text) {
  try {
    // Create Twitter client with OAuth 1.0a credentials
    const client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET_KEY,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET
    });
    
    // Check if in dry run mode
    if (process.env.TWITTER_DRY_RUN === 'true') {
      console.log('[DRY RUN] Would post tweet:', text);
      return { id: 'dry-run-tweet-id', text };
    }
    
    // Post the tweet
    const response = await client.v2.tweet(text);
    return response.data;
  } catch (error) {
    console.error('Error posting tweet with OAuth 1.0a:', error);
    throw error;
  }
}

// Post the tweet
async function main() {
  try {
    console.log(`Attempting to post tweet: "${tweetText}"`);
    
    // Check if dry run mode is enabled
    if (process.env.TWITTER_DRY_RUN === 'true') {
      console.log('\nNOTE: TWITTER_DRY_RUN is set to true in .env');
      console.log('The tweet will not actually be posted to Twitter.');
      console.log('To post real tweets, set TWITTER_DRY_RUN=false in your .env file.');
    }
    
    // Post the tweet
    const result = await postTweetWithOAuth1(tweetText);
    
    console.log('\nResult:', JSON.stringify(result, null, 2));
    
    if (process.env.TWITTER_DRY_RUN === 'true') {
      console.log('\nDry run completed successfully.');
    } else {
      console.log('\nTweet posted successfully!');
    }
  } catch (error) {
    console.error('\nError posting tweet:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
  }
}

main();