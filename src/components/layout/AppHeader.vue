
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

import {
  Menu,
  Layers3,
  Bell,
  UserRound,
  Sun,
  Moon,
  ChevronDown,
  UserCog,
  LogOut,
} from 'lucide-vue-next'

const isUserMenuOpen = ref(false)
const isDarkMode = ref(false)

function toggleUserMenu() {
  isUserMenuOpen.value = !isUserMenuOpen.value
}

function closeUserMenu() {
  isUserMenuOpen.value = false
}

function toggleTheme() {
  isDarkMode.value = !isDarkMode.value

  document.documentElement.classList.toggle(
    'dark',
    isDarkMode.value,
  )

  sessionStorage.setItem(
    'mahya-theme',
    isDarkMode.value ? 'dark' : 'light',
  )
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement

  if (!target.closest('.user-menu-container')) {
    closeUserMenu()
  }
}

onMounted(() => {
  const savedTheme = sessionStorage.getItem('mahya-theme')

  isDarkMode.value = savedTheme === 'dark'

  document.documentElement.classList.toggle(
    'dark',
    isDarkMode.value,
  )

  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <header
    dir="rtl"
    class="relative z-30 flex h-[76px] w-full items-center justify-between bg-[#123D3A] px-5 text-white shadow-[0_3px_14px_rgba(0,0,0,0.12)] sm:px-8 lg:px-10"
  >
    <!-- Right side: Menu and brand -->
    <div class="flex items-center gap-4 sm:gap-6">

      <!-- Sidebar menu -->
      <button
        type="button"
        disabled
        aria-label="منوی اصلی"
        class="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-xl text-white/90 opacity-80"
      >
        <Menu :size="23" :stroke-width="1.9" />
      </button>

      <!-- Brand -->
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white"
        >
          <Layers3 :size="23" :stroke-width="1.8" />
        </div>

        <span class="text-[17px] font-extrabold tracking-tight text-white sm:text-lg">
          محیاپرداز
        </span>
      </div>
    </div>

    <!-- Left side: User actions -->
    <div class="flex items-center gap-2 sm:gap-4">

      <!-- Notifications -->
      <button
        type="button"
        disabled
        aria-label="اعلان‌ها"
        class="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-xl text-white/90 opacity-80"
      >
        <Bell :size="21" :stroke-width="1.8" />
      </button>

      <!-- User menu -->
      <div class="user-menu-container relative">

        <button
          type="button"
          @click="toggleUserMenu"
          :aria-expanded="isUserMenuOpen"
          aria-haspopup="menu"
          class="flex items-center gap-2 rounded-xl px-2.5 py-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <UserRound :size="21" :stroke-width="1.8" />

          <span class="hidden text-sm font-semibold text-white sm:inline">
            نیما
          </span>

          <ChevronDown
            :size="15"
            class="text-white/80 transition-transform duration-200"
            :class="{ 'rotate-180': isUserMenuOpen }"
          />
        </button>

        <!-- User dropdown -->
        <Transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="translate-y-2 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="translate-y-0 opacity-100"
          leave-to-class="translate-y-2 opacity-0"
        >
          <div
            v-if="isUserMenuOpen"
            role="menu"
            class="absolute left-0 top-full mt-3 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white py-2 text-gray-700 shadow-xl"
          >
            <div class="border-b border-gray-100 px-4 py-3">
              <p class="text-sm font-bold text-gray-800">
                نیما
              </p>

              <p class="mt-1 text-xs text-gray-500">
                مدیر سیستم
              </p>
            </div>

            <button
              type="button"
              role="menuitem"
              @click="closeUserMenu"
              class="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-700 transition-colors hover:bg-gray-50"
            >
              <UserCog :size="18" />
              پروفایل کاربری
            </button>

            <button
              type="button"
              role="menuitem"
              @click="closeUserMenu"
              class="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut :size="18" />
              خروج از حساب
            </button>
          </div>
        </Transition>
      </div>

      <!-- Theme toggle -->
      <button
        type="button"
        @click="toggleTheme"
        :aria-label="isDarkMode ? 'فعال کردن تم روشن' : 'فعال کردن تم تاریک'"
        class="flex h-10 w-10 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      >
        <Sun v-if="isDarkMode" :size="21" />
        <Moon v-else :size="21" />
      </button>
    </div>
  </header>
</template>
