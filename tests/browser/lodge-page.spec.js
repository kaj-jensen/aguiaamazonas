import {test,expect} from '@playwright/test';
test('lodge menu, package routes and language switch work',async({page},info)=>{
  await page.goto('/');
  const decline=page.getByRole('button',{name:'Decline',exact:true});if(await decline.isVisible())await decline.click();
  if(info.project.name==='mobile')await page.locator('.mobile-nav summary').click();
  await page.getByRole('link',{name:'Jardim Maravilha Lodge',exact:true}).filter({visible:true}).click();
  await expect(page).toHaveURL(/\/jardim-maravilha-lodge\/$/);
  await expect(page.locator('h1')).toHaveText('Jardim Maravilha Lodge.');
  await expect(page.locator('.lodge-package')).toHaveCount(3);
  await expect(page.locator('[data-lodge-video]')).toHaveCount(1);
  for(const link of await page.locator('.lodge-package .button').all()){const href=await link.getAttribute('href');const r=await page.request.get(href);expect(r.status()).toBe(200);}
  if(info.project.name==='mobile')await page.locator('.mobile-nav summary').click();
  await page.getByRole('link',{name:info.project.name==='mobile'?'Português':'PT',exact:true}).click();
  await expect(page).toHaveURL(/\/pt\/pousada-jardim-maravilha\/$/);
  await expect(page.locator('h1')).toHaveText('Sítio Jardim Maravilha.');
  await expect(page.locator('.lodge-package')).toHaveCount(3);
  for(const image of await page.locator('.lodge-moments img').all()){await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);}
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:info.outputPath('lodge-page.png'),fullPage:true});
  for(const width of [390,901,1024,1280]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width}`).toBe(true);
    if(width>900){const header=await page.locator('.site-header').evaluate(h=>{const brand=h.querySelector('.brand').getBoundingClientRect();const nav=h.querySelector('.desktop-nav').getBoundingClientRect();return {brand:brand.right,nav:nav.left};});expect(header.nav,`menu overlap at ${width}`).toBeGreaterThan(header.brand);}
  }
});
