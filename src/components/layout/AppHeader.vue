
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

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
  BellRing,
} from 'lucide-vue-next'

import { logout } from '../../mock/auth'

const router = useRouter()

const isUserMenuOpen = ref(false)
const isNotificationOpen = ref(false)
const isDarkMode = ref(false)

// User menu
function toggleUserMenu() {
  isNotificationOpen.value = false
  isUserMenuOpen.value = !isUserMenuOpen.value
}

// Notification menu
function toggleNotifications() {
  isUserMenuOpen.value = false
  isNotificationOpen.value = !isNotificationOpen.value
}

// Close menus
function closeMenus() {
  isUserMenuOpen.value = false
  isNotificationOpen.value = false
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement

  if (!target.closest('.header-popover-container')) {
    closeMenus()
  }
}

// Navigate to profile
function goToProfile() {
  closeMenus()
  router.push({ name: 'profile' })
}

// Logout
function handleLogout() {
  closeMenus()
  logout()
  router.push({ name: 'login' })
}

// Theme
function applyTheme(isDark: boolean) {
  isDarkMode.value = isDark

  document.documentElement.classList.toggle('dark', isDark)

  sessionStorage.setItem(
    'mahya-theme',
    isDark ? 'dark' : 'light',
  )
}

function toggleTheme() {
  applyTheme(!isDarkMode.value)
}

onMounted(() => {
  const savedTheme = sessionStorage.getItem('mahya-theme')

  // حالت پیش‌فرض سایت روشن است
  applyTheme(savedTheme === 'dark')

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
      <button
        type="button"
        disabled
        aria-label="منوی اصلی"
        class="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-xl text-white/90 opacity-80"
      >
        <Menu :size="23" :stroke-width="1.9" />
      </button>

      <div class="flex items-center gap-2.5">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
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
      <div class="header-popover-container relative">
        <button
          type="button"
          @click="toggleNotifications"
          :aria-expanded="isNotificationOpen"
          aria-label="اعلان‌ها"
          class="flex h-10 w-10 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <Bell :size="21" :stroke-width="1.8" />
        </button>

        <Transition
          enter-active-class="transition duration-150 ease-out"
          enter-from-class="translate-y-2 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="translate-y-0 opacity-100"
          leave-to-class="translate-y-2 opacity-0"
        >
          <div
            v-if="isNotificationOpen"
            class="absolute left-0 top-full mt-3 w-[290px] overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-700 shadow-xl dark:border-white/10 dark:bg-[#243b35] dark:text-white sm:w-[320px]"
          >
            <div class="flex items-center justify-between border-b border-gray-100 px-4 py-4 dark:border-white/10">
              <span class="text-sm font-bold">
                اعلان‌ها
              </span>

              <BellRing :size="19" class="text-[#168b7b]" />
            </div>

            <div class="flex flex-col items-center px-5 py-9 text-center">
              <div class="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#eef6f2] text-[#168b7b] dark:bg-white/10">
                <Bell :size="25" :stroke-width="1.7" />
              </div>

              <p class="text-sm font-semibold">
                اعلانی وجود ندارد
              </p>

              <p class="mt-2 text-xs leading-6 text-gray-400">
                در حال حاضر اعلان جدیدی برای نمایش وجود ندارد.
              </p>
            </div>
          </div>
        </Transition>
      </div>

      <!-- User menu -->
      <div class="header-popover-container relative">
        <button
          type="button"
          @click="toggleUserMenu"
          :aria-expanded="isUserMenuOpen"
          aria-haspopup="menu"
          class="flex items-center gap-2 rounded-xl px-2.5 py-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <UserRound :size="21" :stroke-width="1.8" />

          <span class="hidden text-sm font-semibold sm:inline">
            نیما
          </span>

          <ChevronDown
            :size="15"
            class="text-white/80 transition-transform duration-200"
            :class="{ 'rotate-180': isUserMenuOpen }"
          />
        </button>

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
            class="absolute left-0 top-full mt-3 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white py-2 text-gray-700 shadow-xl dark:border-white/10 dark:bg-[#243b35] dark:text-white"
          >
            <div class="border-b border-gray-100 px-4 py-3 dark:border-white/10">
              <p class="text-sm font-bold">
                نیما
              </p>

              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                مدیر سیستم
              </p>
            </div>

            <button
              type="button"
              role="menuitem"
              @click="goToProfile"
              class="flex w-full items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-white/5"
            >
              <UserCog :size="18" />
              پروفایل کاربری
            </button>

            <button
              type="button"
              role="menuitem"
              @click="handleLogout"
              class="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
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
        :title="isDarkMode ? 'حالت روشن' : 'حالت تاریک'"
        class="flex h-10 w-10 items-center justify-center rounded-xl text-white transition-all duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      >
        <!-- در حالت روشن خورشید نمایش داده می‌شود -->
        <Sun
          v-if="!isDarkMode"
          :size="21"
          :stroke-width="1.8"
        />

        <!-- در حالت تاریک ماه نمایش داده می‌شود -->
        <Moon
          v-else
          :size="21"
          :stroke-width="1.8"
        />
      </button>
    </div>
  </header>
</template>
