import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Tài liệu đính kèm","description":"","frontmatter":{},"headers":[],"relativePath":"documents/index.md","filePath":"documents/index.md"}');
const _sfc_main = { name: "documents/index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="tai-lieu-đinh-kem" tabindex="-1">Tài liệu đính kèm <a class="header-anchor" href="#tai-lieu-đinh-kem" aria-label="Permalink to &quot;Tài liệu đính kèm&quot;">​</a></h1><p>Trang này gom các file không phải Markdown như Word, Excel, PowerPoint, PDF.</p><h2 id="cach-them-file" tabindex="-1">Cách thêm file <a class="header-anchor" href="#cach-them-file" aria-label="Permalink to &quot;Cách thêm file&quot;">​</a></h2><ol><li>Đặt file vào thư mục <code>docs/public/files/</code>.</li><li>Thêm một dòng vào bảng bên dưới.</li><li>Link file theo dạng <code>/files/ten-file.ext</code>.</li></ol><h2 id="danh-sach-tai-lieu" tabindex="-1">Danh sách tài liệu <a class="header-anchor" href="#danh-sach-tai-lieu" aria-label="Permalink to &quot;Danh sách tài liệu&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Tên tài liệu</th><th>Loại file</th><th>Link</th></tr></thead><tbody><tr><td>Báo cáo đồ án</td><td>PDF / DOCX</td><td>Thêm link sau khi upload file</td></tr><tr><td>Kế hoạch dự án</td><td>XLSX</td><td>Thêm link sau khi upload file</td></tr></tbody></table><h2 id="goi-y" tabindex="-1">Gợi ý <a class="header-anchor" href="#goi-y" aria-label="Permalink to &quot;Gợi ý&quot;">​</a></h2><ul><li>File <code>.md</code> nên chuyển thành trang riêng trong <code>docs/</code>.</li><li>File <code>.docx</code> nên export thêm <code>.pdf</code> để người xem mở nhanh trên trình duyệt.</li><li>File <code>.xlsx</code> nên giữ bản gốc để tải, và tóm tắt nội dung quan trọng thành bảng Markdown.</li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("documents/index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
