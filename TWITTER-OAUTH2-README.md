# Twitter OAuth 2.0 Integration for AbangKriptoAI

This document provides instructions for setting up and using Twitter OAuth 2.0 authentication with the AbangKriptoAI project.

## Overview

The AbangKriptoAI project now supports both OAuth 1.0a and OAuth 2.0 authentication methods for Twitter API integration. OAuth 2.0 provides more granular permissions and improved security features compared to OAuth 1.0a.

## Setup Instructions

### 1. Configure OAuth 2.0 in Twitter Developer Portal

1. Visit the [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Navigate to your project and app settings
3. Under "User authentication settings", enable OAuth 2.0
4. Set the callback URL to: `http://localhost:3000/callback`
5. Select the required scopes:
   - `tweet.read`
   - `tweet.write`
   - `users.read`
   - `offline.access` (for refresh tokens)
6. Save your changes

### 2. Add OAuth 2.0 Credentials to .env

Add your OAuth 2.0 client credentials to your `.env` file:

```
# OAuth 2.0 Credentials
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
```

### 3. Obtain OAuth 2.0 Tokens

Run the OAuth 2.0 authorization script:

```bash
node test-twitter-oauth2.js
```

This will generate an authorization URL. Open this URL in your browser, authorize the application, and you'll be redirected to the callback URL.

Then run the callback handler to exchange the authorization code for tokens:

```bash
node twitter-oauth2-callback.js
```

When prompted, enter the code verifier from the previous step. The script will save the access and refresh tokens to your `.env` file.

## Usage

### Testing OAuth 2.0 Tokens

To verify your OAuth 2.0 tokens are working correctly:

```bash
node test-twitter-oauth2-tokens.js
```

This script will:
1. Test API access using your OAuth 2.0 access token
2. Attempt to refresh the token if access fails
3. Optionally test posting a tweet

### Using OAuth 2.0 in Your Code

Import the OAuth 2.0 integration module:

```javascript
import { postTweetWithOAuth2, getUserInfoWithOAuth2 } from './twitter-oauth2-plugin.js';

// Post a tweet using OAuth 2.0
async function postTweet() {
  try {
    const tweet = await postTweetWithOAuth2('Hello from AbangKriptoAI using OAuth 2.0!');
    console.log('Tweet posted:', tweet);
  } catch (error) {
    console.error('Error posting tweet:', error);
  }
}

// Get user information using OAuth 2.0
async function getUserInfo() {
  try {
    const user = await getUserInfoWithOAuth2();
    console.log('User info:', user);
  } catch (error) {
    console.error('Error getting user info:', error);
  }
}
```

## Troubleshooting

### Token Expiration

OAuth 2.0 access tokens expire after a period of time. If you encounter authentication errors, try refreshing the token:

```javascript
import { refreshOAuth2Token } from './twitter-oauth2-plugin.js';

async function handleTokenExpiration() {
  try {
    const newTokens = await refreshOAuth2Token();
    console.log('Tokens refreshed successfully');
    return newTokens;
  } catch (error) {
    console.error('Error refreshing tokens:', error);
    // You may need to re-authorize if refresh token is expired
  }
}
```

### Common Errors

- **401 Unauthorized**: Your access token may be expired. Try refreshing it.
- **403 Forbidden**: Your app may not have the required permissions. Check your scopes in the Twitter Developer Portal.
- **400 Bad Request**: Check that your request parameters are correct.

## Migrating from OAuth 1.0a

You can continue using OAuth 1.0a alongside OAuth 2.0. The existing Twitter plugin will use OAuth 1.0a credentials, while you can use the new OAuth 2.0 module for additional functionality.

To fully migrate to OAuth 2.0, update your code to use the OAuth 2.0 functions instead of the Twitter plugin's functions.