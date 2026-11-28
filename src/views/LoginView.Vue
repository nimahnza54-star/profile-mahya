
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  Layers3,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
} from 'lucide-vue-next'

import { login } from '../mock/auth'

const router = useRouter()

// Form state
const username = ref('')
const password = ref('')
const rememberMe = ref(false)

// رمز عبور در ابتدا مخفی است
const showPassword = ref(false)

const isLoading = ref(false)
const errorMessage = ref('')

// Mouse effect
const mouseX = ref(50)
const mouseY = ref(50)
const isMouseInside = ref(false)
const reducedMotion = ref(false)

// Static lightning branches
const lightningPaths = [
  'M 100 0 L 130 100 L 90 160 L 150 230 L 120 300',
  'M 130 100 L 60 150 L 80 210 L 30 260',
  'M 60 150 L 10 130',
  'M 350 0 L 320 110 L 370 180 L 330 260 L 390 340',
  'M 320 110 L 260 160 L 280 220 L 220 280',
  'M 650 0 L 620 110 L 670 180 L 620 260 L 680 340',
  'M 620 110 L 550 160 L 580 220 L 520 280',
  'M 900 0 L 870 110 L 920 180 L 870 260 L 940 340',
  'M 870 110 L 810 160 L 830 220 L 770 280',
  'M 50 550 L 110 620 L 80 700 L 150 770 L 120 850',
  'M 110 620 L 180 580 L 210 640',
  'M 350 500 L 320 610 L 370 680 L 320 760 L 390 850',
  'M 320 610 L 250 660 L 280 720 L 220 780',
  'M 650 500 L 620 610 L 670 680 L 620 760 L 690 850',
  'M 620 610 L 550 660 L 580 720 L 520 780',
  'M 950 550 L 900 640 L 950 720 L 900 800',
]

// Track mouse position
function handleMouseMove(event: MouseEvent) {
  if (reducedMotion.value) return

  mouseX.value = (event.clientX / window.innerWidth) * 100
  mouseY.value = (event.clientY / window.innerHeight) * 100
  isMouseInside.value = true
}

function handleMouseLeave() {
  isMouseInside.value = false
}

// Handle reduced motion preference
function handleMotionChange(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches

  if (event.matches) {
    isMouseInside.value = false
  }
}


// Login
function handleLogin() {
  if (isLoading.value) return

  errorMessage.value = ''

  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'لطفاً نام کاربری و رمز عبور را وارد کنید.'
    return
  }

  isLoading.value = true

  const result = login(
    username.value.trim(),
    password.value,
    rememberMe.value,
  )

  if (result.success) {
    router.push({ name: 'dashboard' })
  } else {
    errorMessage.value = result.message
  }

  isLoading.value = false
}

// Event listeners
let motionQuery: MediaQueryList | null = null

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = motionQuery.matches

  window.addEventListener('mousemove', handleMouseMove, {
    passive: true,
  })

  document.addEventListener('mouseleave', handleMouseLeave)

  motionQuery.addEventListener('change', handleMotionChange)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseleave', handleMouseLeave)

  motionQuery?.removeEventListener('change', handleMotionChange)
})
</script>

<template>
  <main
    dir="rtl"
    class="relative isolate flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#0d2532] px-4 py-8 sm:px-6"
  >
    <!-- Background gradients -->
    <div
      class="absolute inset-0 -z-30 bg-[linear-gradient(135deg,#1f3622_0%,#134e4a_38%,#0f2b38_72%,#0d2532_100%)]"
    ></div>

    <div
      class="absolute inset-0 -z-20"
      style="
        background:
          radial-gradient(ellipse at 15% 15%, rgba(83,102,48,.48), transparent 45%),
          radial-gradient(ellipse at 85% 20%, rgba(0,150,136,.25), transparent 45%),
          radial-gradient(ellipse at 50% 100%, rgba(13,70,75,.55), transparent 60%);
      "
    ></div>

    <!-- Static lightning -->
    <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        class="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="lightning-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="50%" stop-color="#2dd4bf" />
            <stop offset="100%" stop-color="#00f5d4" />
          </linearGradient>

          <filter id="lightning-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          stroke="url(#lightning-gradient)"
          stroke-linecap="round"
          stroke-linejoin="round"
          filter="url(#lightning-glow)"
        >
          <path
            v-for="(path, index) in lightningPaths"
            :key="index"
            :d="path"
            :stroke-width="index % 3 === 0 ? 1.5 : 0.9"
            :opacity="index % 3 === 0 ? 0.25 : 0.13"
          />
        </g>
      </svg>
    </div>

    <!-- Mouse reactive glow -->
    <div
      class="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700"
      :class="isMouseInside && !reducedMotion ? 'opacity-100' : 'opacity-0'"
      :style="{
        background: `radial-gradient(circle 230px at ${mouseX}% ${mouseY}%, rgba(0,245,212,.18), rgba(56,189,248,.06) 45%, transparent 100%)`,
      }"
    ></div>

    <!-- Login card -->
    <section
      aria-labelledby="login-heading"
      class="relative z-10 w-full max-w-[420px] rounded-[28px] border border-white/70 bg-[#F8F9F4] px-6 py-8 shadow-[0_30px_100px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11"
    >
      <!-- Company logo -->
      <div class="mb-8 flex items-center justify-center gap-2.5">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d3b37] text-white shadow-md shadow-[#0d3b37]/20"
        >
          <Layers3 :size="22" :stroke-width="1.8" />
        </div>

        <span class="text-[21px] font-extrabold text-[#0d2532]">
          محیاپرداز
        </span>
      </div>

      <!-- Heading -->
      <div class="mb-8 text-center">
        <h1
          id="login-heading"
          class="mb-3 text-[27px] font-extrabold text-[#0d2532] sm:text-3xl"
        >
          خوش آمدید
        </h1>

        <p class="text-sm leading-7 text-[#718078] ">
          برای ورود، اطلاعات حساب خود را وارد کنید.
        </p>
      </div>

      <!-- Login form -->
      <form class="space-y-5" @submit.prevent="handleLogin">
        <!-- Username -->
        <div class="space-y-2">
          <label
            for="username"
            class="block text-sm font-semibold text-[#263d38]"
          >
            نام کاربری
          </label>

          <div class="group relative">
            <UserRound
              :size="20"
              :stroke-width="1.7"
              class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8b9a92] transition-colors group-focus-within:text-[#0d8c7c]"
            />

            <input
              id="username"
              v-model.trim="username"
              type="text"
              name="username"
              autocomplete="username"
              placeholder="نام کاربری خود را وارد کنید"
              required
              class="h-[54px] w-full rounded-xl border border-[#e1e8e2] bg-white pr-12 pl-4 text-right text-sm text-[#183a35] outline-none transition-all placeholder:text-[#a3ada6] hover:border-[#bdcec4] focus:border-[#168b7b] focus:ring-4 focus:ring-[#168b7b]/10"
            />
          </div>
        </div>

        <!-- Password -->
        <div class="space-y-2">
          <label
            for="password"
            class="block text-sm font-semibold text-[#263d38]"
          >
            رمز عبور
          </label>

          <div class="group relative">
            <LockKeyhole
              :size="20"
              :stroke-width="1.7"
              class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8b9a92] transition-colors group-focus-within:text-[#0d8c7c]"
            />

            <input
  id="password"
  v-model="password"
  :type="showPassword ? 'text' : 'password'"
  name="password"
  autocomplete="current-password"
  placeholder="رمز عبور خود را وارد کنید"
  required
  class="h-[54px] w-full rounded-xl border border-[#e1e8e2] bg-white pr-12 pl-12 text-right text-sm text-[#183a35] outline-none transition-all placeholder:text-[#a3ada6] hover:border-[#1084a1] focus:border-[#168b7b] focus:ring-4 focus:ring-[#168b7b]/10"
/>

            <!-- Password visibility button -->
      <button
  type="button"
  @click="showPassword = !showPassword"
  class="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8b9a92]"
>
  <EyeOff v-if="!showPassword" :size="20" />
  <Eye v-else :size="20" />
</button>
          </div>
        </div>

        <!-- Error message -->
        <div
          v-if="errorMessage"
          role="alert"
          class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {{ errorMessage }}
        </div>

        <!-- Remember me and forgot password -->
        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 pt-1">
          <label
            for="rememberMe"
            class="flex cursor-pointer items-center gap-2 text-sm text-[#65756c]"
          >
            <input
              id="rememberMe"
              v-model="rememberMe"
              type="checkbox"
              name="rememberMe"
              class="h-4 w-4 cursor-pointer rounded border-[#cbd5cc] accent-[#0d6f62]"
            />

            <span>مرا به خاطر بسپار</span>
          </label>

          <a
            href="#"
            @click.prevent
            class="text-xs font-semibold text-[#0d6f62] underline-offset-4 transition-colors hover:text-[#00a896] hover:underline sm:text-sm"
          >
            رمز عبور را فراموش کرده‌اید؟
          </a>
        </div>

        <!-- Submit button -->
        <button
          type="submit"
          :disabled="isLoading"
          class="mt-3 flex h-[54px] w-full items-center justify-center rounded-xl bg-gradient-to-l from-[#00a896] via-[#176d60] to-[#0d3b37] px-5 text-sm font-bold text-white shadow-lg shadow-[#0d6f62]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#168b7b]/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ isLoading ? 'در حال بررسی...' : 'ورود به سامانه' }}
        </button>
      </form>
    </section>
  </main>
</template>

<style>
main {
  font-family: 'Vaziry', sans-serif;
}

/* Disable browser password reveal buttons */
input::-ms-reveal,
input::-ms-clear {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
