// Test script to verify Twitter plugin dry run mode functionality
const { TwitterApi } = require('twitter-api-v2');
require('dotenv').config();

// Log the current Twitter configuration
console.log('Twitter Configuration:');
console.log('- Dry Run Mode:', process.env.TWITTER_DRY_RUN);
console.log('- Enable Post:', process.env.TWITTER_ENABLE_POST);
console.log('- Post Immediately:', process.env.TWITTER_POST_IMMEDIATELY);
console.log('- Post Interval:', process.env.TWITTER_POST_INTERVAL);

// Create a Twitter client with the configured credentials
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET_KEY,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
});

// Function to simulate a dry run tweet
async function simulateDryRunTweet(text) {
  console.log('\nSimulating tweet in dry run mode:');
  console.log(`Tweet text: "${text}"`);
  console.log('In production mode, this would be posted to Twitter');
  
  // Check if we can verify read-only credentials
  try {
    // This should work even with read-only credentials
    const user = await client.v2.me();
    console.log('\nAuthentication successful (read access)');
    console.log('Connected as:', user.data.name, `(@${user.data.username})`);
    return true;
  } catch (error) {
    console.error('\nAuthentication error:', error.message);
    if (error.code === 401) {
      console.error('Invalid credentials or expired tokens');
    } else if (error.code === 403) {
      console.error('Credentials have insufficient permissions');
      console.error('Access level:', error.headers?.['x-access-level'] || 'unknown');
    }
    return false;
  }
}

// Run the test
simulateTwitterPlugin();

async function simulateTwitterPlugin() {
  console.log('\n=== Twitter Plugin Dry Run Simulation ===');
  
  // Simulate how the plugin would process a tweet in dry run mode
  const tweetText = 'Bitcoin price is looking bullish today! #crypto #BTC';
  
  if (process.env.TWITTER_DRY_RUN === 'true') {
    console.log('\nDry run mode is enabled - no tweets will be posted');
    await simulateDryRunTweet(tweetText);
  } else {
    console.log('\nWARNING: Dry run mode is disabled!');
    console.log('This script would attempt to post a real tweet');
    
    if (process.env.TWITTER_ENABLE_POST === 'true') {
      console.log('Tweet posting is enabled - aborting test for safety');
    } else {
      console.log('Tweet posting is disabled - proceeding with simulation');
      await simulateDryRunTweet(tweetText);
    }
  }
  
  console.log('\n=== Simulation Complete ===');
}