
<script setup lang="ts">
import AppHeader from '../components/layout/AppHeader.vue'
</script>

<template>
  <div
    dir="rtl"
    class="min-h-dvh bg-[#F4F7F5] transition-colors duration-300 dark:bg-[#172522]"
  >
    <AppHeader />

    <main class="mx-auto w-full px-5 py-8 transition-colors duration-300 sm:px-8 lg:px-10">
      <h1
        class="text-2xl font-extrabold text-[#183A35] transition-colors duration-300 dark:text-[#E5EFEB]"
      >
        داشبورد
      </h1>

      <p
        class="mt-3 text-base leading-7 text-[#718078] transition-colors duration-300 dark:text-[#A4B7AF]"
      >
        محتوای اصلی داشبورد در این قسمت قرار می‌گیرد.
      </p>
    </main>
  </div>
</template>
