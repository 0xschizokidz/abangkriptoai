// Twitter OAuth 2.0 callback handler
import dotenv from 'dotenv';
import axios from 'axios';
import http from 'http';
import url from 'url';
import fs from 'fs/promises';

// Initialize dotenv
dotenv.config();

// Create a simple HTTP server to handle the callback
const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const { pathname, query } = parsedUrl;
  
  if (pathname === '/callback') {
    // Handle OAuth callback
    console.log('Received callback with query parameters:', query);
    
    if (query.error) {
      console.error('Authentication error:', query.error);
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end(`<h1>Authentication Error</h1><p>${query.error}</p>`);
      return;
    }
    
    if (!query.code) {
      console.error('No authorization code received');
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end('<h1>Error</h1><p>No authorization code received</p>');
      return;
    }
    
    // Prompt for code verifier
    console.log('\nPlease enter the code verifier from the previous step:');
    process.stdin.once('data', async (data) => {
      const codeVerifier = data.toString().trim();
      
      try {
        // Exchange code for token
        const tokenResponse = await exchangeCodeForToken(query.code, codeVerifier);
        
        // Save tokens to a file
        await saveTokens(tokenResponse);
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h1>Authentication Successful</h1><p>You can close this window now.</p>');
        
        // Close the server after successful authentication
        setTimeout(() => {
          server.close();
          console.log('\nServer closed. You can now use the tokens for API access.');
          process.exit(0);
        }, 1000);
      } catch (error) {
        console.error('Token exchange error:', error.message);
        if (error.response) {
          console.error('Status:', error.response.status);
          console.error('Data:', JSON.stringify(error.response.data, null, 2));
        }
        
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end('<h1>Token Exchange Error</h1><p>Check the console for details.</p>');
      }
    });
  } else {
    // Handle other routes
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Function to exchange authorization code for token
async function exchangeCodeForToken(code, codeVerifier) {
  console.log('\nExchanging authorization code for token...');
  
  const params = new URLSearchParams();
  params.append('client_id', process.env.TWITTER_CLIENT_ID);
  params.append('client_secret', process.env.TWITTER_CLIENT_SECRET);
  params.append('code', code);
  params.append('grant_type', 'authorization_code');
  params.append('redirect_uri', 'http://localhost:3000/callback');
  params.append('code_verifier', codeVerifier);
  
  const response = await axios({
    method: 'post',
    url: 'https://api.twitter.com/2/oauth2/token',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: params.toString()
  });
  
  console.log('Token exchange successful!');
  return response.data;
}

// Function to save tokens to a file
async function saveTokens(tokenData) {
  const tokenFile = '.twitter-oauth2-tokens.json';
  
  // Add timestamp
  tokenData.obtained_at = new Date().toISOString();
  
  await fs.writeFile(tokenFile, JSON.stringify(tokenData, null, 2));
  console.log(`\nTokens saved to ${tokenFile}`);
  console.log('Access token:', tokenData.access_token.substring(0, 10) + '...');
  
  // Update .env file with the new tokens
  try {
    const envContent = await fs.readFile('.env', 'utf8');
    let updatedContent = envContent;
    
    // Add OAuth 2.0 access token if not already present
    if (!envContent.includes('TWITTER_OAUTH2_ACCESS_TOKEN=')) {
      updatedContent += `\n# OAuth 2.0 Access Token\nTWITTER_OAUTH2_ACCESS_TOKEN=${tokenData.access_token}\n`;
    } else {
      updatedContent = updatedContent.replace(
        /TWITTER_OAUTH2_ACCESS_TOKEN=.*/,
        `TWITTER_OAUTH2_ACCESS_TOKEN=${tokenData.access_token}`
      );
    }
    
    // Add OAuth 2.0 refresh token if not already present
    if (tokenData.refresh_token && !envContent.includes('TWITTER_OAUTH2_REFRESH_TOKEN=')) {
      updatedContent += `TWITTER_OAUTH2_REFRESH_TOKEN=${tokenData.refresh_token}\n`;
    } else if (tokenData.refresh_token) {
      updatedContent = updatedContent.replace(
        /TWITTER_OAUTH2_REFRESH_TOKEN=.*/,
        `TWITTER_OAUTH2_REFRESH_TOKEN=${tokenData.refresh_token}`
      );
    }
    
    await fs.writeFile('.env', updatedContent);
    console.log('.env file updated with OAuth 2.0 tokens');
  } catch (error) {
    console.error('Failed to update .env file:', error.message);
  }
}

// Start the server
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log('Waiting for callback from Twitter OAuth 2.0 authorization...');
});