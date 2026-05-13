import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Yêu cầu hệ thống","description":"","frontmatter":{},"headers":[],"relativePath":"requirements/index.md","filePath":"requirements/index.md"}');
const _sfc_main = { name: "requirements/index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="yeu-cau-he-thong" tabindex="-1">Yêu cầu hệ thống <a class="header-anchor" href="#yeu-cau-he-thong" aria-label="Permalink to &quot;Yêu cầu hệ thống&quot;">​</a></h1><p>Trang này dùng để mô tả yêu cầu chức năng và phi chức năng của hệ thống.</p><h2 id="yeu-cau-chuc-nang" tabindex="-1">Yêu cầu chức năng <a class="header-anchor" href="#yeu-cau-chuc-nang" aria-label="Permalink to &quot;Yêu cầu chức năng&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Mã</th><th>Tên yêu cầu</th><th>Mô tả</th><th>Độ ưu tiên</th></tr></thead><tbody><tr><td>FR-001</td><td></td><td></td><td>Must</td></tr><tr><td>FR-002</td><td></td><td></td><td>Should</td></tr></tbody></table><h2 id="yeu-cau-phi-chuc-nang" tabindex="-1">Yêu cầu phi chức năng <a class="header-anchor" href="#yeu-cau-phi-chuc-nang" aria-label="Permalink to &quot;Yêu cầu phi chức năng&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Mã</th><th>Nhóm</th><th>Mô tả</th></tr></thead><tbody><tr><td>NFR-001</td><td>Hiệu năng</td><td></td></tr><tr><td>NFR-002</td><td>Bảo mật</td><td></td></tr><tr><td>NFR-003</td><td>Khả dụng</td><td></td></tr></tbody></table><h2 id="tai-lieu-lien-quan" tabindex="-1">Tài liệu liên quan <a class="header-anchor" href="#tai-lieu-lien-quan" aria-label="Permalink to &quot;Tài liệu liên quan&quot;">​</a></h2><ul><li><a href="./../use-cases">Use Case</a></li><li><a href="./../user-flow">User Flow</a></li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("requirements/index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
