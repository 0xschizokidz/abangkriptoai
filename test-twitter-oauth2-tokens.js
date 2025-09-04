// Test script to verify Twitter API OAuth 2.0 tokens
import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs/promises';

// Initialize dotenv
dotenv.config();

// Log the current Twitter OAuth 2.0 configuration
console.log('Twitter OAuth 2.0 Token Configuration:');
console.log('- Access Token:', process.env.TWITTER_OAUTH2_ACCESS_TOKEN ? '✓ Set' : '✗ Missing');
console.log('- Refresh Token:', process.env.TWITTER_OAUTH2_REFRESH_TOKEN ? '✓ Set' : '✗ Missing');

// Function to test API access with OAuth 2.0 token
async function testApiAccess() {
  if (!process.env.TWITTER_OAUTH2_ACCESS_TOKEN) {
    console.error('No OAuth 2.0 access token available. Cannot test API access.');
    return false;
  }
  
  try {
    console.log('\nTesting API access with OAuth 2.0 token...');
    
    // Make a request to get the authenticated user's information
    const response = await axios({
      method: 'get',
      url: 'https://api.twitter.com/2/users/me',
      headers: {
        'Authorization': `Bearer ${process.env.TWITTER_OAUTH2_ACCESS_TOKEN}`
      }
    });
    
    console.log('API access successful!');
    console.log('User information:', JSON.stringify(response.data, null, 2));
    
    return true;
  } catch (error) {
    console.error('API access failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
    return false;
  }
}

// Function to test posting a tweet
async function testPostTweet() {
  if (!process.env.TWITTER_OAUTH2_ACCESS_TOKEN) {
    console.error('No OAuth 2.0 access token available. Cannot post tweet.');
    return false;
  }
  
  try {
    console.log('\nTesting tweet posting with OAuth 2.0 token...');
    
    // Create tweet content with timestamp to make it unique
    const tweetText = `Test tweet from AbangKriptoAI using OAuth 2.0 - ${new Date().toISOString()}`;
    
    // Make a request to post a tweet
    const response = await axios({
      method: 'post',
      url: 'https://api.twitter.com/2/tweets',
      headers: {
        'Authorization': `Bearer ${process.env.TWITTER_OAUTH2_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: {
        text: tweetText
      }
    });
    
    console.log('Tweet posted successfully!');
    console.log('Tweet data:', JSON.stringify(response.data, null, 2));
    
    return true;
  } catch (error) {
    console.error('Tweet posting failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
    return false;
  }
}

// Function to refresh the access token
async function refreshAccessToken() {
  if (!process.env.TWITTER_OAUTH2_REFRESH_TOKEN) {
    console.error('No refresh token available. Cannot refresh access token.');
    return false;
  }
  
  try {
    console.log('\nRefreshing access token...');
    
    const params = new URLSearchParams();
    params.append('refresh_token', process.env.TWITTER_OAUTH2_REFRESH_TOKEN);
    params.append('grant_type', 'refresh_token');
    params.append('client_id', process.env.TWITTER_CLIENT_ID);
    
    const response = await axios({
      method: 'post',
      url: 'https://api.twitter.com/2/oauth2/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });
    
    console.log('Token refresh successful!');
    
    // Update .env file with the new tokens
    try {
      const envContent = await fs.readFile('.env', 'utf8');
      let updatedContent = envContent;
      
      // Update OAuth 2.0 access token
      updatedContent = updatedContent.replace(
        /TWITTER_OAUTH2_ACCESS_TOKEN=.*/,
        `TWITTER_OAUTH2_ACCESS_TOKEN=${response.data.access_token}`
      );
      
      // Update OAuth 2.0 refresh token if provided
      if (response.data.refresh_token) {
        updatedContent = updatedContent.replace(
          /TWITTER_OAUTH2_REFRESH_TOKEN=.*/,
          `TWITTER_OAUTH2_REFRESH_TOKEN=${response.data.refresh_token}`
        );
      }
      
      await fs.writeFile('.env', updatedContent);
      console.log('.env file updated with new OAuth 2.0 tokens');
      
      // Update process.env with new tokens
      process.env.TWITTER_OAUTH2_ACCESS_TOKEN = response.data.access_token;
      if (response.data.refresh_token) {
        process.env.TWITTER_OAUTH2_REFRESH_TOKEN = response.data.refresh_token;
      }
      
      return true;
    } catch (error) {
      console.error('Failed to update .env file:', error.message);
      return false;
    }
  } catch (error) {
    console.error('Token refresh failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
    return false;
  }
}

// Run the tests
async function runTests() {
  console.log('=== Twitter OAuth 2.0 Token Test ===');
  
  // Test API access
  const accessSuccess = await testApiAccess();
  
  if (!accessSuccess) {
    console.log('\nAttempting to refresh the access token...');
    const refreshSuccess = await refreshAccessToken();
    
    if (refreshSuccess) {
      console.log('\nRetrying API access with new token...');
      await testApiAccess();
    }
  }
  
  // Ask if user wants to test posting a tweet
  console.log('\nDo you want to test posting a tweet? (y/n)');
  process.stdin.once('data', async (data) => {
    const answer = data.toString().trim().toLowerCase();
    
    if (answer === 'y' || answer === 'yes') {
      await testPostTweet();
    } else {
      console.log('Tweet posting test skipped.');
    }
    
    process.exit(0);
  });
}

runTests();