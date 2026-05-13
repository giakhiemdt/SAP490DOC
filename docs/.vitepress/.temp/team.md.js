import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Thành viên nhóm","description":"","frontmatter":{},"headers":[],"relativePath":"team.md","filePath":"team.md"}');
const _sfc_main = { name: "team.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="thanh-vien-nhom" tabindex="-1">Thành viên nhóm <a class="header-anchor" href="#thanh-vien-nhom" aria-label="Permalink to &quot;Thành viên nhóm&quot;">​</a></h1><table tabindex="0"><thead><tr><th>Vai trò</th><th>Họ tên</th><th>Công việc chính</th></tr></thead><tbody><tr><td>Leader</td><td></td><td></td></tr><tr><td>Backend</td><td></td><td></td></tr><tr><td>Frontend</td><td></td><td></td></tr><tr><td>Mobile</td><td></td><td></td></tr><tr><td>Tester</td><td></td><td></td></tr></tbody></table><h2 id="lien-he" tabindex="-1">Liên hệ <a class="header-anchor" href="#lien-he" aria-label="Permalink to &quot;Liên hệ&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Kênh</th><th>Link</th></tr></thead><tbody><tr><td>GitHub</td><td></td></tr><tr><td>Google Drive</td><td></td></tr><tr><td>Nhóm chat</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("team.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const team = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  team as default
};
