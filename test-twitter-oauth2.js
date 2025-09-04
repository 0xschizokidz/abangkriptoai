// Test script to verify Twitter API OAuth 2.0 credentials
import dotenv from 'dotenv';
import axios from 'axios';
import crypto from 'crypto';
import querystring from 'querystring';

// Initialize dotenv
dotenv.config();

// Log the current Twitter OAuth 2.0 configuration
console.log('Twitter OAuth 2.0 Configuration:');
console.log('- Client ID:', process.env.TWITTER_CLIENT_ID ? '✓ Set' : '✗ Missing');
console.log('- Client Secret:', process.env.TWITTER_CLIENT_SECRET ? '✓ Set' : '✗ Missing');

// Generate PKCE code verifier and challenge
function generatePKCE() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  
  return { codeVerifier, codeChallenge };
}

// Function to get app-only bearer token
async function getAppOnlyBearerToken() {
  try {
    console.log('\nAttempting to get app-only bearer token...');
    
    // Encode client credentials
    const credentials = Buffer.from(
      `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
    ).toString('base64');
    
    // Make request to OAuth 2.0 token endpoint
    const response = await axios({
      method: 'post',
      url: 'https://api.twitter.com/2/oauth2/token',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: 'grant_type=client_credentials'
    });
    
    console.log('App-only bearer token obtained successfully!');
    return response.data.access_token;
  } catch (error) {
    console.error('Failed to get app-only bearer token:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
    return null;
  }
}

// Function to generate authorization URL for OAuth 2.0 PKCE flow
function generateAuthUrl() {
  const { codeVerifier, codeChallenge } = generatePKCE();
  
  // Save code verifier for later use
  console.log('\nCode Verifier (save this for token exchange):', codeVerifier);
  
  const params = {
    response_type: 'code',
    client_id: process.env.TWITTER_CLIENT_ID,
    redirect_uri: 'http://localhost:3000/callback',
    scope: 'tweet.read tweet.write users.read offline.access',
    state: crypto.randomBytes(16).toString('hex'),
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  };
  
  const authUrl = `https://twitter.com/i/oauth2/authorize?${querystring.stringify(params)}`;
  console.log('\nAuthorization URL (open in browser):');
  console.log(authUrl);
  
  console.log('\nAfter authorization, you will be redirected to your callback URL with a code parameter.');
  console.log('Use that code along with the code verifier to exchange for an access token.');
  
  return { authUrl, codeVerifier };
}

// Function to test API access with bearer token
async function testApiAccess(bearerToken) {
  if (!bearerToken) {
    console.error('No bearer token available. Cannot test API access.');
    return;
  }
  
  try {
    console.log('\nTesting API access with bearer token...');
    
    // Make a simple request to the Twitter API
    const response = await axios({
      method: 'get',
      url: 'https://api.twitter.com/2/tweets/search/recent?query=crypto',
      headers: {
        'Authorization': `Bearer ${bearerToken}`
      }
    });
    
    console.log('API access successful!');
    console.log(`Found ${response.data.meta.result_count} tweets about crypto`);
    
    if (response.data.data && response.data.data.length > 0) {
      console.log('\nSample tweet:');
      console.log(`- Text: ${response.data.data[0].text}`);
      console.log(`- ID: ${response.data.data[0].id}`);
    }
    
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

// Run the tests
async function runTests() {
  console.log('=== Twitter OAuth 2.0 API Test ===');
  
  // First try app-only authentication
  const bearerToken = await getAppOnlyBearerToken();
  if (bearerToken) {
    await testApiAccess(bearerToken);
  } else {
    console.log('\nFalling back to user authentication flow...');
    generateAuthUrl();
  }
}

runTests();