<template>
  <t-layout id="app">
    <t-header>
      <t-head-menu theme="light" :value="activeMenu" height="64px" @change="handleActiveMenu">
        <template #logo>
          <img
            height="28"
            class="logo"
            src="https://tdesign.gtimg.com/site/baseLogo-light.png"
            alt="logo"
          />
        </template>
        <t-menu-item value="home">Home</t-menu-item>
        <t-menu-item value="workbench">Workbench</t-menu-item>
        <template #operations>
          <t-button variant="text" shape="square">
            <t-icon name="notification-filled" />
          </t-button>
          <t-button variant="text" shape="square">
            <t-icon name="home" />
          </t-button>
        </template>
      </t-head-menu>
    </t-header>
    <t-content class="content">
      <RouterView />
    </t-content>
    <t-footer> Copyright </t-footer>
  </t-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ROUTE_PATH } from '@/router'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path.split('/')[1] || 'home')

const handleActiveMenu = (val: string) => {
  const pathMap: Record<string, ROUTE_PATH> = {
    home: ROUTE_PATH.DEFAULT,
    workbench: ROUTE_PATH.WORKBENCH,
  }
  const path = pathMap[val]
  if (path) router.push(path)
}
</script>

<style scoped>
#app {
  min-height: 100vh;
}

.logo {
  display: block;
}
</style>
