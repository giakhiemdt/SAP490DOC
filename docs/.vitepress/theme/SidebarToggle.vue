<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const collapsed = ref(false)

const label = computed(() => collapsed.value ? 'Open sidebar' : 'Close sidebar')

onMounted(() => {
  collapsed.value = localStorage.getItem('sap490-sidebar') === 'collapsed'
  document.documentElement.classList.toggle('sap-sidebar-collapsed', collapsed.value)
})

function toggleSidebar() {
  collapsed.value = !collapsed.value
  document.documentElement.classList.toggle('sap-sidebar-collapsed', collapsed.value)
  localStorage.setItem('sap490-sidebar', collapsed.value ? 'collapsed' : 'expanded')
}
</script>

<template>
  <div class="SapSidebarControls">
    <button class="SapSidebarToggle" type="button" :aria-label="label" :title="label" @click="toggleSidebar">
      <span class="SapSidebarToggleIcon" aria-hidden="true">
        <span></span>
        <span></span>
      </span>
    </button>
  </div>
</template>
