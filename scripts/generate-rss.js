const fs = require('fs');
const path = require('path');

// Simple RSS generator
const posts = [
    {
        slug: 'getting-started-with-nextjs',
        title: 'Getting Started with Next.js 15',
        date: '2024-01-15',
        author: 'Sarah Johnson',
        excerpt: 'Learn how to build modern web applications with Next.js 15, the latest version of the popular React framework.',
    },
    {
        slug: 'mastering-typescript',
        title: 'Mastering TypeScript for React Development',
        date: '2024-01-20',
        author: 'Michael Chen',
        excerpt: 'Discover how TypeScript can improve your React development workflow with type safety and better developer experience.',
    },
    {
        slug: 'tailwind-css-best-practices',
        title: 'Tailwind CSS Best Practices for 2024',
        date: '2024-01-25',
        author: 'Emily Rodriguez',
        excerpt: 'Learn the best practices for using Tailwind CSS to build beautiful, maintainable user interfaces.',
    },
    {
        slug: 'building-scalable-react-apps',
        title: 'Building Scalable React Applications',
        date: '2024-02-01',
        author: 'David Kim',
        excerpt: 'Explore architectural patterns and best practices for building large-scale React applications that are maintainable and performant.',
    },
    {
        slug: 'web-performance-optimization',
        title: 'Modern Web Performance Optimization Techniques',
        date: '2024-02-05',
        author: 'Alex Martinez',
        excerpt: 'Deep dive into modern web performance optimization techniques to make your websites blazingly fast.',
    },
];

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>DevBlog - Modern Web Development Insights</title>
    <link>${baseUrl}</link>
    <description>A high-performance blog platform built with Next.js, featuring articles on web development, React, TypeScript, and modern JavaScript.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml"/>
${posts.map(post => `    <item>
      <title>${post.title}</title>
      <link>${baseUrl}/posts/${post.slug}</link>
      <description>${post.excerpt}</description>
      <author>${post.author}</author>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <guid>${baseUrl}/posts/${post.slug}</guid>
    </item>`).join('\n')}
  </channel>
</rss>`;

const publicPath = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicPath)) {
    fs.mkdirSync(publicPath, { recursive: true });
}

fs.writeFileSync(path.join(publicPath, 'rss.xml'), rss);
console.log('✅ RSS feed generated successfully at public/rss.xml');
