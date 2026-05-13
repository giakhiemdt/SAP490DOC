import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"UI/UX","description":"","frontmatter":{},"headers":[],"relativePath":"ui-ux.md","filePath":"ui-ux.md"}');
const _sfc_main = { name: "ui-ux.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="ui-ux" tabindex="-1">UI/UX <a class="header-anchor" href="#ui-ux" aria-label="Permalink to &quot;UI/UX&quot;">​</a></h1><h2 id="wireframe" tabindex="-1">Wireframe <a class="header-anchor" href="#wireframe" aria-label="Permalink to &quot;Wireframe&quot;">​</a></h2><p>Đặt ảnh màn hình, mockup hoặc link Figma ở đây.</p><table tabindex="0"><thead><tr><th>Màn hình</th><th>Link / hình ảnh</th><th>Ghi chú</th></tr></thead><tbody><tr><td>Login</td><td></td><td></td></tr><tr><td>Dashboard</td><td></td><td></td></tr></tbody></table><h2 id="quy-uoc-giao-dien" tabindex="-1">Quy ước giao diện <a class="header-anchor" href="#quy-uoc-giao-dien" aria-label="Permalink to &quot;Quy ước giao diện&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Nhóm</th><th>Quy ước</th></tr></thead><tbody><tr><td>Màu sắc</td><td></td></tr><tr><td>Typography</td><td></td></tr><tr><td>Component</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("ui-ux.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const uiUx = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  uiUx as default
};
