const fs = require('fs');
const path = require('path');

// Simple sitemap generator
const posts = [
    { slug: 'getting-started-with-nextjs', date: '2024-01-15' },
    { slug: 'mastering-typescript', date: '2024-01-20' },
    { slug: 'tailwind-css-best-practices', date: '2024-01-25' },
    { slug: 'building-scalable-react-apps', date: '2024-02-01' },
    { slug: 'web-performance-optimization', date: '2024-02-05' },
];

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/blog</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
${posts.map(post => `  <url>
    <loc>${baseUrl}/posts/${post.slug}</loc>
    <lastmod>${post.date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>`;

const publicPath = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicPath)) {
    fs.mkdirSync(publicPath, { recursive: true });
}

fs.writeFileSync(path.join(publicPath, 'sitemap.xml'), sitemap);
console.log('✅ Sitemap generated successfully at public/sitemap.xml');
