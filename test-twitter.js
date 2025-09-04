// Simple script to test Twitter API credentials
import { TwitterApi } from 'twitter-api-v2';

// Twitter API credentials from .env
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET_KEY,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
});

// Test authentication
async function testAuth() {
  try {
    console.log('Testing Twitter API authentication...');
    const user = await client.v2.me();
    console.log('Authentication successful!');
    console.log('User ID:', user.data.id);
    console.log('Username:', user.data.username);
    console.log('Name:', user.data.name);
    return true;
  } catch (error) {
    console.error('Authentication failed:', error);
    return false;
  }
}

// Post a test tweet
async function postTweet(text) {
  try {
    console.log('Posting tweet...');
    const tweet = await client.v2.tweet(text);
    console.log('Tweet posted successfully!');
    console.log('Tweet ID:', tweet.data.id);
    console.log('Tweet text:', tweet.data.text);
    return true;
  } catch (error) {
    console.error('Failed to post tweet:', error);
    return false;
  }
}

// Run tests
async function runTests() {
  const authSuccess = await testAuth();
  if (authSuccess) {
    await postTweet('Test tweet from AbangKriptoAI at ' + new Date().toISOString());
  }
}

runTests();