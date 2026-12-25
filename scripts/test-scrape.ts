import * as cheerio from 'cheerio'; 
async function run() { 
  const res = await fetch('https://sumadijasajam.rs/poziv-ucesnicima-komdel-expo-a-2026/'); 
  const html = await res.text(); 
  const $ = cheerio.load(html); 
  console.log('fusion-image-wrapper:', $('.fusion-image-wrapper img').length); 
  console.log('post-content img:', $('.post-content img').first().attr('src')); 
  console.log('og:image:', $('meta[property="og:image"]').attr('content')); 
} 
run();
