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
      { text: 'Tổng quan', link: '/project/overview' },
      { text: 'Nghiệp vụ', link: '/business/' },
      { text: 'Kỹ thuật', link: '/technical/implementation-plan' },
      { text: 'UI', link: '/ui/query-editor' },
      { text: 'Tài liệu', link: '/documents/' }
    ],
    sidebar: [
      {
        text: 'Tổng quan',
        items: [
          { text: 'Trang chủ', link: '/' },
          { text: 'Giới thiệu dự án', link: '/project/overview' },
          { text: 'Thành viên nhóm', link: '/team/' },
          { text: 'Kế hoạch', link: '/project-plan/' }
        ]
      },
      {
        text: 'Nghiệp vụ và yêu cầu',
        items: [
          { text: 'Nghiệp vụ dự án', link: '/business/' },
          { text: 'Yêu cầu hệ thống', link: '/requirements/' },
          { text: 'Use Case', link: '/use-cases/' },
          { text: 'User Flow', link: '/user-flow/' }
        ]
      },
      {
        text: 'Thiết kế hệ thống',
        items: [
          { text: 'Kế hoạch triển khai', link: '/technical/implementation-plan' },
          { text: 'SQL validation rules', link: '/security/sql-validation-rules' },
          { text: 'Kiến trúc', link: '/architecture/' },
          { text: 'Database', link: '/database/' },
          { text: 'API', link: '/api/' },
          { text: 'UI/UX', link: '/ui-ux/' }
        ]
      },
      {
        text: 'Giao diện',
        items: [
          { text: 'Query Editor', link: '/ui/query-editor' },
          { text: 'Saved Queries', link: '/ui/saved-queries' },
          { text: 'Query Logs', link: '/ui/query-logs' }
        ]
      },
      {
        text: 'Kiểm thử',
        items: [
          { text: 'Test Plan', link: '/testing/test-plan' }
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
