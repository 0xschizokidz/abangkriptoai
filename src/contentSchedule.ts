/**
 * Content Schedule Configuration for AbangKriptoAI
 * 
 * This file contains the automated content generation schedule configuration
 * that was previously in character.ts. It's separated since contentSchedule
 * is not part of the standard Character type.
 */

export const contentSchedule = {
  enabled: true,
  timeZone: 'Asia/Kuala_Lumpur',
  dailyTweets: [
    { type: 'market_update', frequency: 'daily', timeOfDay: '08:00' },
    { type: 'news_roundup', frequency: 'daily', timeOfDay: '19:00' },
    { type: 'educational', frequency: 'weekly', dayOfWeek: 'Wednesday', timeOfDay: '12:00' },
    { type: 'community_spotlight', frequency: 'weekly', dayOfWeek: 'Friday', timeOfDay: '16:00' },
  ],
};