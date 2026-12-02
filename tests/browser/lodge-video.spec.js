import {test,expect} from '@playwright/test';
const path='/jardim-maravilha-lodge/';
test('full lodge film starts when visible without another click',async({page})=>{
  const media=[];page.on('request',r=>{if(r.url().endsWith('.mp4'))media.push(r.url());});
  await page.goto(path);
  const video=page.locator('[data-lodge-video]');
  await expect(video).toHaveAttribute('preload','none');
  expect(media).toEqual([]);
  await video.scrollIntoViewIfNeeded();
  await expect.poll(()=>video.evaluate(v=>!v.paused&&v.videoWidth>0&&v.duration>24)).toBe(true);
  await expect.poll(()=>video.evaluate(v=>v.currentSrc)).toContain('lodge-film.mp4');
  await expect(video).toHaveAttribute('controls','');
  await expect(page.locator('[data-full-video]')).toHaveCount(0);
  // Playback continues past the former eight-second preview boundary.
  await expect.poll(()=>video.evaluate(v=>v.currentTime),{timeout:15000}).toBeGreaterThan(9);
  expect(await video.evaluate(v=>v.paused)).toBe(false);
  await video.evaluate(v=>v.pause());
  await page.locator('h1').scrollIntoViewIfNeeded();
  await video.scrollIntoViewIfNeeded();
  expect(await video.evaluate(v=>v.paused)).toBe(true);
});
test('reduced motion keeps manual playback and video metadata',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const media=[];page.on('request',r=>{if(r.url().endsWith('.mp4'))media.push(r.url());});
  await page.goto(path);const video=page.locator('[data-lodge-video]');await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('controls','');
  expect(media).toEqual([]);
  const schemas=await page.locator('script[type="application/ld+json"]').allTextContents();
  const schema=schemas.map(s=>JSON.parse(s)).find(s=>s['@type']==='VideoObject');
  expect(schema.duration).toBe('PT25S');expect(schema.contentUrl).toContain('lodge-film.mp4');
});
test('individual lodge packages keep their information free of video',async({page})=>{
  for(const path of ['/experiences/2-day-amazon-experience-at-jardim-maravilha-guesthouse/','/experiences/3-days-2-nights-at-rio-preto-da-eva-lodge/','/experiences/4-days-3-nights-at-jardim-maravilha-lodge/','/pt/experiencias/2-dias-no-sitio-jardim-maravilha/','/pt/experiencias/3-dias-2-noites-no-sitio-jardim-maravilha/','/pt/experiencias/4-dias-3-noites-no-sitio-jardim-maravilha/']){
    await page.goto(path);await expect(page.locator('video')).toHaveCount(0);await expect(page.locator('.itinerary')).toBeVisible();
  }
});
