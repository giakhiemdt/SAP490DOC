import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Biên bản họp","description":"","frontmatter":{},"headers":[],"relativePath":"meeting-notes.md","filePath":"meeting-notes.md"}');
const _sfc_main = { name: "meeting-notes.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="bien-ban-hop" tabindex="-1">Biên bản họp <a class="header-anchor" href="#bien-ban-hop" aria-label="Permalink to &quot;Biên bản họp&quot;">​</a></h1><h2 id="danh-sach-buoi-hop" tabindex="-1">Danh sách buổi họp <a class="header-anchor" href="#danh-sach-buoi-hop" aria-label="Permalink to &quot;Danh sách buổi họp&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Ngày</th><th>Nội dung</th><th>Người tham gia</th><th>Link biên bản</th></tr></thead><tbody><tr><td></td><td></td><td></td><td></td></tr></tbody></table><h2 id="template-bien-ban" tabindex="-1">Template biên bản <a class="header-anchor" href="#template-bien-ban" aria-label="Permalink to &quot;Template biên bản&quot;">​</a></h2><h3 id="ngay-hop" tabindex="-1">Ngày họp <a class="header-anchor" href="#ngay-hop" aria-label="Permalink to &quot;Ngày họp&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Mục</th><th>Nội dung</th></tr></thead><tbody><tr><td>Thời gian</td><td></td></tr><tr><td>Người tham gia</td><td></td></tr><tr><td>Nội dung chính</td><td></td></tr><tr><td>Quyết định</td><td></td></tr><tr><td>Công việc tiếp theo</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("meeting-notes.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const meetingNotes = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  meetingNotes as default
};
