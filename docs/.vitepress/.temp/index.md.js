import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Tài liệu đồ án SAP490","description":"","frontmatter":{},"headers":[],"relativePath":"index.md","filePath":"index.md"}');
const _sfc_main = { name: "index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="tai-lieu-đo-an-sap490" tabindex="-1">Tài liệu đồ án SAP490 <a class="header-anchor" href="#tai-lieu-đo-an-sap490" aria-label="Permalink to &quot;Tài liệu đồ án SAP490&quot;">​</a></h1><p>Đây là cổng tài liệu nội bộ của nhóm. Mỗi mục trong menu là một trang riêng, có thể mở như một website bình thường.</p><h2 id="truy-cap-nhanh" tabindex="-1">Truy cập nhanh <a class="header-anchor" href="#truy-cap-nhanh" aria-label="Permalink to &quot;Truy cập nhanh&quot;">​</a></h2><ul><li><a href="./requirements/">Yêu cầu hệ thống</a></li><li><a href="./use-cases">Use Case</a></li><li><a href="./architecture/">Kiến trúc hệ thống</a></li><li><a href="./database">Database</a></li><li><a href="./api">API Documentation</a></li><li><a href="./documents/">Tài liệu đính kèm</a></li></ul><h2 id="quy-uoc-luu-tai-lieu" tabindex="-1">Quy ước lưu tài liệu <a class="header-anchor" href="#quy-uoc-luu-tai-lieu" aria-label="Permalink to &quot;Quy ước lưu tài liệu&quot;">​</a></h2><ul><li>Nội dung cần đọc trực tiếp trên web: viết bằng Markdown trong thư mục <code>docs/</code>.</li><li>File Word, Excel, PowerPoint, PDF: đặt trong <code>docs/public/files/</code>.</li><li>Hình ảnh: đặt trong <code>docs/public/images/</code>.</li><li>Khi có trang mới, thêm trang đó vào sidebar trong <code>docs/.vitepress/config.ts</code>.</li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
