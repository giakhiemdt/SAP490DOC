# SAP490 Documentation

Trang tài liệu FE-only cho đồ án SAP490, xây dựng bằng VitePress và deploy lên GitHub Pages.

## Chạy local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Thêm tài liệu

- Tạo file Markdown trong `docs/`.
- Thêm link trang mới vào `docs/.vitepress/config.ts`.
- Đặt file Word, Excel, PDF trong `docs/public/files/` rồi link bằng đường dẫn `/files/ten-file.ext`.
