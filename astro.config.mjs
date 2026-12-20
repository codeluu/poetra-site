// @ts-check
import {readdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Public site origin — used for canonical URLs (BaseLayout) and future
  // sitemap/OG work. Framework metadata only; deployment is unchanged.
  site: 'https://poetra.art',
  integrations:[{name:'public-sitemap',hooks:{'astro:build:done':({dir})=>{
    const root=fileURLToPath(dir);
    const paths=readdirSync(root,{recursive:true}).filter(f=>/(^|\/)index\.html$/.test(f)&&! /^(studio|static|404)\//.test(f));
    const entries=paths.sort().map(f=>'<url><loc>'+new URL('/'+f.slice(0,-10),'https://poetra.art').href.replaceAll('&','&amp;')+'</loc></url>');
    writeFileSync(root+'pages.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.join('')+'</urlset>');
  }}}],
});
