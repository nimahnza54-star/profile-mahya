
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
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

import { logout, getCurrentUser } from '../../mock/auth'
import { useProfileStore } from '../../stores/Profile'

const router = useRouter()
const profileStore = useProfileStore()

const isUserMenuOpen = ref(false)
const isNotificationOpen = ref(false)
const isDarkMode = ref(false)

// اطلاعات کاربر فعال
const displayName = computed(() => {
  const profile = profileStore.currentProfile

  if (!profile) return 'کاربر'

  return (
    [profile.firstName, profile.lastName]
      .filter(Boolean)
      .join(' ') || profile.username
  )
})

const userRole = computed(() => {
  return profileStore.currentProfile?.role ?? ''
})

const avatar = computed(() => {
  return profileStore.currentProfile?.avatar ?? null
})

// باز و بسته کردن منوی کاربری
function toggleUserMenu() {
  isNotificationOpen.value = false
  isUserMenuOpen.value = !isUserMenuOpen.value
}

// باز و بسته کردن اعلان‌ها
function toggleNotifications() {
  isUserMenuOpen.value = false
  isNotificationOpen.value = !isNotificationOpen.value
}

// بستن منوها
function closeMenus() {
  isUserMenuOpen.value = false
  isNotificationOpen.value = false
}

// تشخیص کلیک خارج از منوها
function handleClickOutside(event: MouseEvent) {
  const target = event.target

  if (
    target instanceof Element &&
    !target.closest('.header-popover-container')
  ) {
    closeMenus()
  }
}

// رفتن به صفحه پروفایل
function goToProfile() {
  closeMenus()
  router.push({ name: 'profile' })
}

// خروج از حساب کاربری
function handleLogout() {
  closeMenus()

  logout()
  profileStore.clearCurrentUser()

  router.push({ name: 'login' })
}

// اعمال تم تاریک یا روشن
function applyTheme(isDark: boolean) {
  isDarkMode.value = isDark

  document.documentElement.classList.toggle('dark', isDark)

  // خطای احتمالی دسترسی به localStorage نباید مانع تغییر تم شود
  try {
    localStorage.setItem(
      'mahya-theme',
      isDark ? 'dark' : 'light',
    )
  } catch (error) {
    console.error('خطا در ذخیره تنظیمات تم:', error)
  }
}

// دریافت تم ذخیره‌شده
function getSavedTheme(): boolean {
  try {
    return localStorage.getItem('mahya-theme') === 'dark'
  } catch (error) {
    console.error('خطا در دریافت تنظیمات تم:', error)
    return false
  }
}

// تغییر تم
function toggleTheme() {
  applyTheme(!isDarkMode.value)
}

// مقداردهی اولیه هدر
onMounted(async () => {
  // بارگذاری اطلاعات پروفایل
  await profileStore.loadProfiles()

  // دریافت حساب فعال
  const currentUser = getCurrentUser()

  if (currentUser) {
    profileStore.setCurrentUser(currentUser.id)
  }

  // اعمال تم ذخیره‌شده
  applyTheme(getSavedTheme())

  // ثبت رویداد کلیک خارج از منوها
  document.addEventListener('click', handleClickOutside)
})

// پاک‌سازی رویداد هنگام خروج کامپوننت
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <header
    dir="rtl"
    class="relative z-30 flex h-[76px] w-full items-center justify-between bg-[#123D3A] px-5 text-white shadow-[0_3px_14px_rgba(0,0,0,0.12)] sm:px-8 lg:px-10"
  >
    <!-- سمت راست: منو و برند -->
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

    <!-- سمت چپ: عملیات کاربر -->
    <div class="flex items-center gap-2 sm:gap-4">

      <!-- اعلان‌ها -->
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

              <BellRing
                :size="19"
                class="text-[#168b7b]"
              />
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

      <!-- منوی کاربری -->
      <div class="header-popover-container relative">
        <button
          type="button"
          @click="toggleUserMenu"
          :aria-expanded="isUserMenuOpen"
          aria-haspopup="menu"
          aria-label="منوی کاربری"
          class="flex items-center gap-2 rounded-xl px-2.5 py-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <img
            v-if="avatar"
            :src="avatar"
            :alt="displayName"
            class="h-8 w-8 rounded-full border border-white/30 object-cover"
          />

          <UserRound
            v-else
            :size="21"
            :stroke-width="1.8"
          />

          <span class="hidden text-sm font-semibold sm:inline">
            {{ displayName }}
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
                {{ displayName }}
              </p>

              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {{ userRole }}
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

      <!-- تغییر تم -->
      <button
        type="button"
        @click="toggleTheme"
        :aria-label="isDarkMode ? 'فعال کردن تم روشن' : 'فعال کردن تم تاریک'"
        :title="isDarkMode ? 'حالت روشن' : 'حالت تاریک'"
        class="flex h-10 w-10 items-center justify-center rounded-xl text-white transition-all duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      >
        <Sun
          v-if="!isDarkMode"
          :size="21"
          :stroke-width="1.8"
        />

        <Moon
          v-else
          :size="21"
          :stroke-width="1.8"
        />
      </button>
    </div>
  </header>
</template>
