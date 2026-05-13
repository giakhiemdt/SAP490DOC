import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Use Case","description":"","frontmatter":{},"headers":[],"relativePath":"use-cases.md","filePath":"use-cases.md"}');
const _sfc_main = { name: "use-cases.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="use-case" tabindex="-1">Use Case <a class="header-anchor" href="#use-case" aria-label="Permalink to &quot;Use Case&quot;">​</a></h1><h2 id="danh-sach-tac-nhan" tabindex="-1">Danh sách tác nhân <a class="header-anchor" href="#danh-sach-tac-nhan" aria-label="Permalink to &quot;Danh sách tác nhân&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Actor</th><th>Mô tả</th></tr></thead><tbody><tr><td>Guest</td><td></td></tr><tr><td>User</td><td></td></tr><tr><td>Admin</td><td></td></tr></tbody></table><h2 id="danh-sach-use-case" tabindex="-1">Danh sách use case <a class="header-anchor" href="#danh-sach-use-case" aria-label="Permalink to &quot;Danh sách use case&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Mã</th><th>Use case</th><th>Actor</th><th>Mô tả ngắn</th></tr></thead><tbody><tr><td>UC-001</td><td></td><td></td><td></td></tr><tr><td>UC-002</td><td></td><td></td><td></td></tr></tbody></table><h2 id="chi-tiet-use-case" tabindex="-1">Chi tiết use case <a class="header-anchor" href="#chi-tiet-use-case" aria-label="Permalink to &quot;Chi tiết use case&quot;">​</a></h2><h3 id="uc-001" tabindex="-1">UC-001 <a class="header-anchor" href="#uc-001" aria-label="Permalink to &quot;UC-001&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Mục</th><th>Nội dung</th></tr></thead><tbody><tr><td>Tên</td><td></td></tr><tr><td>Actor</td><td></td></tr><tr><td>Tiền điều kiện</td><td></td></tr><tr><td>Luồng chính</td><td></td></tr><tr><td>Luồng thay thế</td><td></td></tr><tr><td>Hậu điều kiện</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("use-cases.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const useCases = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  useCases as default
};
