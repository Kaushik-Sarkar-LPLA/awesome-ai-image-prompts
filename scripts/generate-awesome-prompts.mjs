#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

const SITE_BASE = 'https://promptgrabber.com';
const PROMPTS_API = `${SITE_BASE}/api/prompts?limit=30&offset=0`;
const SITEMAP_URL = `${SITE_BASE}/sitemaps/static.xml`;
const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'application/json,application/xml,text/xml,*/*',
};

const args = process.argv.slice(2);
const outArg = args.find((a) => a.startsWith('--out='));
const outputDir = outArg ? outArg.slice('--out='.length) : './awesome-ai-image-prompts';
fs.mkdirSync(outputDir, { recursive: true });

const AI_TOOLS = [
  { name: 'Prompt to Image', path: '/generate', desc: 'Generate high-resolution AI images from text prompts using Z-Image-Turbo' },
  { name: 'Image to Prompt', path: '/reverse-prompt', desc: 'Reverse-engineer any image into a detailed reusable AI prompt' },
  { name: 'Image to Cartoon', path: '/cartoonizer', desc: 'Convert portraits and photos into cartoon, anime, and 3D styles' },
  { name: 'AI Image Upscaler', path: '/upscale', desc: 'Upscale and sharpen low-resolution AI art and photos' },
  { name: 'Portrait Bokeh', path: '/add-bokeh', desc: 'Add studio shallow-depth-of-field background blur to portraits' },
  { name: 'Background Studio', path: '/background-changer', desc: 'Replace photo backgrounds cleanly in the browser' },
  { name: 'Background Remover', path: '/remove-background', desc: 'Instant transparent PNG cutout for portraits and products' },
  { name: 'Magic Eraser', path: '/magic-eraser', desc: 'Remove unwanted objects, blemishes, and distractions' },
  { name: 'Portrait Retouch', path: '/retouch', desc: 'Natural skin, tone, and studio lighting portrait retouching' },
  { name: 'Profile Photo Maker', path: '/profile-photo', desc: 'Create polished avatars and social profile photos' },
  { name: 'Film Looks', path: '/film-looks', desc: 'Apply Kodak, Fuji, and cinema color grading presets' },
  { name: 'Photo Restore', path: '/photo-restore', desc: 'Restore faded, scratched, or vintage photographs' },
];

async function fetchTopPrompts() {
  const res = await fetch(PROMPTS_API, { headers: FETCH_HEADERS });
  if (!res.ok) throw new Error(`Prompts API HTTP ${res.status}`);
  const json = await res.json();
  return Array.isArray(json.data) ? json.data : [];
}

async function fetchHubUrls() {
  const res = await fetch(SITEMAP_URL, { headers: FETCH_HEADERS });
  if (!res.ok) throw new Error(`Sitemap HTTP ${res.status}`);
  const xml = await res.text();
  const matches = xml.match(/<loc>(.*?)<\/loc>/g) || [];
  return matches
    .map((m) => m.replace(/<\/?loc>/g, '').trim())
    .filter((u) => u.includes('/prompts/'));
}

function titleFromSlug(url) {
  const slug = new URL(url).pathname.split('/').filter(Boolean).pop() || '';
  return slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
    .replace(/\bAi\b/g, 'AI')
    .replace(/\b3d\b/g, '3D')
    .replace(/\bUi\b/g, 'UI')
    .replace(/\bUx\b/g, 'UX')
    .replace(/\bGpt\b/g, 'GPT');
}

function categorizeHubs(hubUrls) {
  const groups = {
    'AI Models': [],
    'Portraits & Characters': [],
    'Art Styles & Aesthetics': [],
    'Photography & Lighting': [],
    'Design, Logos & UI': [],
    'Scenes, Subjects & More': [],
  };

  for (const url of hubUrls) {
    const p = new URL(url).pathname.toLowerCase();
    if (/midjourney|flux|dall-e|chatgpt|stable-diffusion|nano-banana|gemini|sora|ideogram|leonardo/.test(p)) {
      groups['AI Models'].push(url);
    } else if (/portrait|headshot|character|avatar|fashion|couple|wedding|cosplay|selfie|corporate/.test(p)) {
      groups['Portraits & Characters'].push(url);
    } else if (/anime|ghibli|pixar|cyberpunk|watercolor|oil-painting|3d|pixel|comic|cartoon|vintage|retro|minimalist|surreal/.test(p)) {
      groups['Art Styles & Aesthetics'].push(url);
    } else if (/photo|cinematic|bokeh|film|lighting|golden-hour|macro|street|studio|monochrome|black-and-white/.test(p)) {
      groups['Photography & Lighting'].push(url);
    } else if (/logo|ui|ux|poster|wallpaper|icon|mockup|packaging|typography|branding|illustration|vector|t-shirt/.test(p)) {
      groups['Design, Logos & UI'].push(url);
    } else {
      groups['Scenes, Subjects & More'].push(url);
    }
  }
  return groups;
}

function escapePipe(str) {
  return String(str || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
}

async function main() {
  const [prompts, hubUrls] = await Promise.all([fetchTopPrompts(), fetchHubUrls()]);
  const groups = categorizeHubs(hubUrls);
  const today = new Date().toISOString().slice(0, 10);

  const lines = [
    '# Awesome AI Image Prompts',
    '',
    '[![PromptGrabber](https://img.shields.io/badge/PromptGrabber-180%2C000%2B%20Prompts-black?style=flat-square)](https://promptgrabber.com)',
    `[![Collections](https://img.shields.io/badge/Curated%20Hubs-${hubUrls.length}-blue?style=flat-square)](https://promptgrabber.com/prompts)`,
    '[![Free AI Tools](https://img.shields.io/badge/Free%20AI%20Tools-12-emerald?style=flat-square)](https://promptgrabber.com/apps)',
    '',
    'Curated directory of **180,000+ free AI image prompts**, prompt collections, and free browser AI creative tools from **[PromptGrabber](https://promptgrabber.com)** — compatible with **Midjourney**, **Nano Banana (Gemini)**, **ChatGPT / GPT-Image**, **Flux**, **DALL-E**, and **Stable Diffusion**.',
    '',
    `> Auto-synced from [promptgrabber.com](https://promptgrabber.com) on **${today}**.`,
    '',
    '## Table of Contents',
    '- [Free AI Creative Tools](#free-ai-creative-tools)',
    '- [Featured Prompts](#featured-prompts)',
    '- [Prompt Collections by Category](#prompt-collections-by-category)',
    '',
    '## Free AI Creative Tools',
    '',
    '| Tool | Description | Launch |',
    '| :--- | :--- | :--- |',
    ...AI_TOOLS.map((t) => `| **${t.name}** | ${t.desc} | [Open Tool](${SITE_BASE}${t.path}) |`),
    '',
    '## Featured Prompts',
    '',
    '| Title | Category | Prompt Snippet | Link |',
    '| :--- | :--- | :--- | :--- |',
    ...prompts.slice(0, 20).map((p) => {
      const title = escapePipe(p.title || 'Untitled Prompt').slice(0, 60);
      const cat = escapePipe(p.category || 'General');
      const snippet = escapePipe(p.prompt || '').slice(0, 95) + ((p.prompt || '').length > 95 ? '...' : '');
      const url = `${SITE_BASE}/prompt/${encodeURIComponent(p.id)}`;
      return `| **${title}** | ${cat} | \`${snippet}\` | [View Prompt](${url}) |`;
    }),
    '',
    '## Prompt Collections by Category',
    '',
  ];

  for (const [groupName, urls] of Object.entries(groups)) {
    if (urls.length === 0) continue;
    lines.push(`### ${groupName} (${urls.length})`, '');
    for (const url of urls) {
      lines.push(`- [${titleFromSlug(url)}](${url})`);
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    'Explore all 180,000+ prompts, copy in one click, or reverse-engineer any image at **[promptgrabber.com](https://promptgrabber.com)**.',
    ''
  );

  const outPath = path.join(outputDir, 'README.md');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`Generated ${outPath}: ${hubUrls.length} hubs, ${prompts.length} prompts.`);
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
