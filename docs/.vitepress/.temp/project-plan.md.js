import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Kế hoạch dự án","description":"","frontmatter":{},"headers":[],"relativePath":"project-plan.md","filePath":"project-plan.md"}');
const _sfc_main = { name: "project-plan.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="ke-hoach-du-an" tabindex="-1">Kế hoạch dự án <a class="header-anchor" href="#ke-hoach-du-an" aria-label="Permalink to &quot;Kế hoạch dự án&quot;">​</a></h1><h2 id="timeline" tabindex="-1">Timeline <a class="header-anchor" href="#timeline" aria-label="Permalink to &quot;Timeline&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Giai đoạn</th><th>Thời gian</th><th>Kết quả cần có</th></tr></thead><tbody><tr><td>Khởi động</td><td></td><td>Chốt đề tài, phạm vi, thành viên</td></tr><tr><td>Phân tích</td><td></td><td>Yêu cầu, use case, user flow</td></tr><tr><td>Thiết kế</td><td></td><td>Kiến trúc, database, UI/UX</td></tr><tr><td>Phát triển</td><td></td><td>FE, BE, tích hợp</td></tr><tr><td>Kiểm thử</td><td></td><td>Test case, bug list, báo cáo</td></tr><tr><td>Hoàn thiện</td><td></td><td>Slide, báo cáo, demo</td></tr></tbody></table><h2 id="cong-viec-hien-tai" tabindex="-1">Công việc hiện tại <a class="header-anchor" href="#cong-viec-hien-tai" aria-label="Permalink to &quot;Công việc hiện tại&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Công việc</th><th>Người phụ trách</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead><tbody><tr><td></td><td></td><td>Todo</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("project-plan.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const projectPlan = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  projectPlan as default
};
