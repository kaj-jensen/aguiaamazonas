import {test,expect} from '@playwright/test';
const path='/experiences/3-days-2-nights-at-rio-preto-da-eva-lodge/';
test('drone preview waits for visibility and full video plays on request',async({page})=>{
  const media=[];page.on('request',r=>{if(r.url().endsWith('.mp4'))media.push(r.url());});
  await page.goto(path);
  const video=page.locator('[data-lodge-video]');
  await expect(video).toHaveAttribute('preload','none');
  // The section starts beneath the hero. Moving it into view enables only the lightweight preview.
  await video.scrollIntoViewIfNeeded();
  await expect.poll(()=>video.evaluate(v=>v.currentSrc)).toContain('lodge-preview.mp4');
  await expect.poll(()=>video.evaluate(v=>!v.paused&&v.videoWidth>0)).toBe(true);
  expect(media.some(u=>u.endsWith('lodge-drone.mp4'))).toBe(false);
  await page.getByRole('button',{name:'Pause preview',exact:true}).click();
  await expect.poll(()=>video.evaluate(v=>v.paused)).toBe(true);
  await page.getByRole('button',{name:'Watch the full video · 25 seconds',exact:true}).click();
  await expect.poll(()=>video.evaluate(v=>v.currentSrc)).toContain('lodge-drone.mp4');
  await expect.poll(()=>video.evaluate(v=>!v.paused&&v.duration>24)).toBe(true);
  await expect(video).toHaveAttribute('controls','');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:test.info().outputPath('lodge-video.png')});
});
test('reduced motion keeps an explicit play control and video metadata',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const media=[];page.on('request',r=>{if(r.url().endsWith('.mp4'))media.push(r.url());});
  await page.goto(path);const video=page.locator('[data-lodge-video]');await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('controls','');
  await expect(page.locator('.lodge-video-actions')).toBeHidden();
  expect(media).toEqual([]);
  const schemas=await page.locator('script[type="application/ld+json"]').allTextContents();
  const schema=schemas.map(s=>JSON.parse(s)).find(s=>s['@type']==='VideoObject');
  expect(schema.duration).toBe('PT25S');expect(schema.contentUrl).toContain('lodge-drone.mp4');
});
