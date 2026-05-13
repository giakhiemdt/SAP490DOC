import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'SAP490 Docs',
  description: 'Tài liệu đồ án SAP490',
  base: process.env.BASE_PATH || '/',
  cleanUrls: true,
  appearance: true,
  themeConfig: {
    siteTitle: 'SAP490DOC',
    nav: [
      { text: 'Trang chủ', link: '/' },
      { text: 'Yêu cầu', link: '/requirements/' },
      { text: 'Thiết kế', link: '/architecture/' },
      { text: 'Tài liệu', link: '/documents/' }
    ],
    sidebar: [
      {
        text: 'Tổng quan',
        items: [
          { text: 'Giới thiệu', link: '/' },
          { text: 'Thành viên nhóm', link: '/team/' },
          { text: 'Kế hoạch', link: '/project-plan/' }
        ]
      },
      {
        text: 'Phân tích yêu cầu',
        items: [
          { text: 'Yêu cầu hệ thống', link: '/requirements/' },
          { text: 'Use Case', link: '/use-cases/' },
          { text: 'User Flow', link: '/user-flow/' }
        ]
      },
      {
        text: 'Thiết kế hệ thống',
        items: [
          { text: 'Kiến trúc', link: '/architecture/' },
          { text: 'Database', link: '/database/' },
          { text: 'API', link: '/api/' },
          { text: 'UI/UX', link: '/ui-ux/' }
        ]
      },
      {
        text: 'Quản lý dự án',
        items: [
          { text: 'Biên bản họp', link: '/meeting-notes/' },
          { text: 'Tài liệu đính kèm', link: '/documents/' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/' }
    ],
    search: {
      provider: 'local'
    }
  }
})
