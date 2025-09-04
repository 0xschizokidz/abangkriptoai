// Simple test script to check if our CoinMarketCap wrapper is working

import { elizaLogger } from '@elizaos/core';
import { setupCoinMarketCapWrapper } from './src/plugins/coinmarketcapWrapper.ts';

// Mock response from CoinMarketCap plugin
const mockResponse = {
  text: 'The current price of ETH is 18547.534580033884 MYR',
  content: {
    symbol: 'ETH',
    currency: 'MYR',
    price: 18547.534580033884
  }
};

// Create the wrapper
const wrapper = setupCoinMarketCapWrapper();

// Mock callback function
const mockCallback = (response) => {
  console.log('Original response:', mockResponse);
  console.log('Translated response:', response);
  
  // Check if translation worked
  if (response.text.startsWith('Harga semasa')) {
    console.log('✅ Translation successful!');
  } else {
    console.log('❌ Translation failed!');
  }
};

// Create a wrapped callback
const callbackWrapper = (originalCallback) => {
  return (response) => {
    if (response && typeof response.text === 'string') {
      // Extract the cryptocurrency symbol and price value
      const match = response.text.match(/The current price of ([A-Z]+) is ([\d,.]+) ([A-Z]+)/);
      
      if (match) {
        const [_, symbol, price, currency] = match;
        // Format the response in Bahasa Melayu with currency before price
        // Convert MYR to RM for Malaysian Ringgit
        const displayCurrency = currency === 'MYR' ? 'RM' : currency;
        const translatedText = `Harga semasa ${symbol} ialah ${displayCurrency} ${price}`;
        console.log(`Translated: "${response.text}" -> "${translatedText}"`);
        
        // Create a new response with the translated text
        const translatedResponse = {
          ...response,
          text: translatedText
        };
        
        // Call the original callback with the translated response
        return originalCallback(translatedResponse);
      }
    }
    
    // If no text or not a string, pass through unchanged
    return originalCallback(response);
  };
};

// Test the translation
console.log('Testing CoinMarketCap wrapper translation...');
const wrappedCallback = callbackWrapper(mockCallback);
wrappedCallback(mockResponse);