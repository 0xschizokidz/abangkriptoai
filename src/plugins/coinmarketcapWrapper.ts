import { elizaLogger } from '@elizaos/core';

/**
 * Custom wrapper for CoinMarketCap plugin responses
 * This wrapper intercepts GET_PRICE action responses and translates them to Bahasa Melayu
 */
export const setupCoinMarketCapWrapper = () => {
  // Original handler reference
  let originalHandler: any = null;
  
  // Translation map for common phrases
  const translations = {
    'The current price of': 'Harga semasa',
    'is': 'ialah',
    'Error fetching price': 'Ralat mendapatkan harga',
  };
  
  // Function to translate the response text
  const translateResponse = (text: string): string => {
    // Extract the cryptocurrency symbol and price value
    const match = text.match(/The current price of ([A-Z]+) is ([\d,.]+) ([A-Z]+)/);
    
    if (match) {
      const [_, symbol, price, currency] = match;
      // Format the response in Bahasa Melayu with currency before price
      // Convert MYR to RM for Malaysian Ringgit
      const displayCurrency = currency === 'MYR' ? 'RM' : currency;
      return `Harga semasa ${symbol} ialah ${displayCurrency} ${price}`;
    }
    
    // Handle error messages
    if (text.startsWith('Error fetching price')) {
      return text.replace('Error fetching price', 'Ralat mendapatkan harga');
    }
    
    // Fallback: return the original text if no translation pattern matches
    return text;
  };
  
  // Custom callback wrapper
  const callbackWrapper = (originalCallback: any) => {
    return (response: any) => {
      if (response && typeof response.text === 'string') {
        // Translate the response text
        const translatedText = translateResponse(response.text);
        elizaLogger.log(`[CoinMarketCapWrapper] Translated: "${response.text}" -> "${translatedText}"`);
        
        // Create a new response with the translated text
        const translatedResponse = {
          ...response,
          text: translatedText
        };
        
        // Call the original callback with the translated response
        return originalCallback(translatedResponse);
      }
      
      // If no text or not a string, pass through unchanged
      return originalCallback(response);
    };
  };
  
  return {
    name: 'coinmarketcap-wrapper',
    description: 'Wrapper for CoinMarketCap plugin to translate responses to Bahasa Melayu',
    actions: [
      {
        name: 'GET_PRICE',
        similes: [
          'CHECK_PRICE',
          'PRICE_CHECK',
          'GET_CRYPTO_PRICE',
          'CHECK_CRYPTO_PRICE',
          'GET_TOKEN_PRICE',
          'CHECK_TOKEN_PRICE'
        ],
        validate: async (runtime: any, message: any) => {
          // Find the original handler if not already stored
          if (!originalHandler) {
            const plugins = runtime.getPlugins();
            const coinmarketcapPlugin = plugins.find((p: any) => p.name === 'coinmarketcap');
            
            if (coinmarketcapPlugin) {
              const getPriceAction = coinmarketcapPlugin.actions.find(
                (a: any) => a.name === 'GET_PRICE'
              );
              
              if (getPriceAction) {
                originalHandler = getPriceAction.handler;
                elizaLogger.log('[CoinMarketCapWrapper] Original handler found and stored');
              }
            }
          }
          
          // Use the original validate function if available
          if (originalHandler && originalHandler.validate) {
            return originalHandler.validate(runtime, message);
          }
          
          return true;
        },
        description: 'Get the current price of a cryptocurrency from CoinMarketCap (with Bahasa Melayu translation)',
        handler: async (runtime: any, message: any, state: any, options: any, callback: any) => {
          elizaLogger.log('[CoinMarketCapWrapper] Intercepting GET_PRICE action');
          
          if (!originalHandler) {
            elizaLogger.error('[CoinMarketCapWrapper] Original handler not found');
            if (callback) {
              callback({
                text: 'Ralat mendapatkan harga: Pengendali asal tidak dijumpai',
                content: { error: 'Original handler not found' }
              });
            }
            return false;
          }
          
          // Call the original handler with our wrapped callback
          return originalHandler(runtime, message, state, options, callback ? callbackWrapper(callback) : undefined);
        },
        // Use the same examples as the original
        examples: originalHandler?.examples || []
      }
    ],
    evaluators: [],
    providers: []
  };
};