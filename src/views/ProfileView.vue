
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import DashboardView from './DashboardView.vue'

import { getCurrentUser } from '../mock/auth'
import { useProfileStore } from '../stores/profile'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  UserRound,
  Camera,
  Save,
  X,
} from 'lucide-vue-next'

const router = useRouter()
const profileStore = useProfileStore()

const isOpen = ref(true)
const isSaving = ref(false)
const isReadingImage = ref(false)

const firstName = ref('')
const lastName = ref('')
const previewAvatar = ref<string | null>(null)

const selectedFile = ref<File | null>(null)
const avatarChanged = ref(false)

const errorMessage = ref('')
const successMessage = ref('')

const avatarInput = ref<HTMLInputElement | null>(null)

let activeReader: FileReader | null = null

const currentProfile = computed(() => {
  return profileStore.currentProfile
})

const fullName = computed(() => {
  return [firstName.value, lastName.value]
    .filter(Boolean)
    .join(' ')
})

// بارگذاری اطلاعات پروفایل
onMounted(async () => {
  await profileStore.loadProfiles()

  const user = getCurrentUser()

  if (!user) {
    router.push({ name: 'login' })
    return
  }

  profileStore.setCurrentUser(user.id)

  const profile = profileStore.currentProfile

  if (profile) {
    firstName.value = profile.firstName
    lastName.value = profile.lastName
    previewAvatar.value = profile.avatar
  }
})

// انتخاب تصویر پروفایل
function handleImageChange(event: Event) {
  errorMessage.value = ''
  successMessage.value = ''

  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  input.value = ''

  if (activeReader) {
    activeReader.abort()
    activeReader = null
  }

  isReadingImage.value = false

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  if (!allowedTypes.includes(file.type)) {
    errorMessage.value = 'فرمت تصویر باید JPG، PNG یا WebP باشد.'
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'حجم تصویر نباید بیشتر از ۵ مگابایت باشد.'
    return
  }

  const reader = new FileReader()

  activeReader = reader
  isReadingImage.value = true

  reader.onload = () => {
    if (typeof reader.result === 'string') {
      previewAvatar.value = reader.result
      selectedFile.value = file
      avatarChanged.value = true
    } else {
      errorMessage.value = 'خواندن تصویر با مشکل مواجه شد.'
    }

    isReadingImage.value = false
    activeReader = null
  }

  reader.onerror = () => {
    errorMessage.value = 'امکان خواندن تصویر وجود ندارد. دوباره تلاش کنید.'
    isReadingImage.value = false
    activeReader = null
  }

  reader.onabort = () => {
    isReadingImage.value = false
    activeReader = null
  }

  reader.readAsDataURL(file)
}

// حذف تصویر پروفایل
function removeAvatar() {
  if (isSaving.value || isReadingImage.value) return

  previewAvatar.value = null
  selectedFile.value = null
  avatarChanged.value = true

  errorMessage.value = ''
  successMessage.value = ''

  if (avatarInput.value) {
    avatarInput.value.value = ''
  }
}

// ذخیره اطلاعات پروفایل
async function saveProfile() {
  if (isSaving.value || isReadingImage.value) return

  errorMessage.value = ''
  successMessage.value = ''

  if (!firstName.value.trim()) {
    errorMessage.value = 'نام نمی‌تواند خالی باشد.'
    return
  }

  isSaving.value = true

  try {
    // ذخیره تصویر در صورت تغییر
    if (avatarChanged.value) {
      await profileStore.updateAvatar(previewAvatar.value)
    }

    // ذخیره اطلاعات متنی
    profileStore.updateProfile({
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim(),
    })

    selectedFile.value = null
    avatarChanged.value = false

    successMessage.value = 'اطلاعات پروفایل با موفقیت ذخیره شد.'

    // بستن پنجره پس از ذخیره موفق
    closeDialog(false)
  } catch (error) {
    console.error('خطا در ذخیره پروفایل:', error)

    errorMessage.value = 'ذخیره اطلاعات با مشکل مواجه شد. دوباره تلاش کنید.'
  } finally {
    isSaving.value = false
  }
}

// لغو تغییرات و بازگرداندن اطلاعات ذخیره‌شده
function cancelChanges() {
  if (isSaving.value) return

  // متوقف کردن خواندن تصویر
  if (activeReader) {
    activeReader.abort()
    activeReader = null
  }

  isReadingImage.value = false

  const profile = currentProfile.value

  if (profile) {
    firstName.value = profile.firstName
    lastName.value = profile.lastName
    previewAvatar.value = profile.avatar
  }

  selectedFile.value = null
  avatarChanged.value = false

  errorMessage.value = ''
  successMessage.value = ''

  if (avatarInput.value) {
    avatarInput.value.value = ''
  }

  // بستن پنجره بعد از لغو تغییرات
  closeDialog(false)
}

// بستن پنجره پروفایل
function closeDialog(open: boolean) {
  isOpen.value = open

  if (!open) {
    router.push({ name: 'dashboard' })
  }
}
</script>

<template>
  <div>
    <!-- داشبورد در پس‌زمینه -->
    <DashboardView />

    <!-- پنجره پروفایل -->
    <Dialog
      :open="isOpen"
      @update:open="closeDialog"
    >
      <DialogContent
        dir="rtl"
        class="max-h-[85vh] w-[calc(100%-24px)] max-w-[820px] overflow-y-auto rounded-2xl border-gray-200 bg-white p-0 dark:border-white/10 dark:bg-[#1d302b]"
      >
        <DialogHeader class="border-b border-gray-100 px-6 py-5 text-right dark:border-white/10">
          <DialogTitle class="text-lg font-bold text-[#183A35] dark:text-[#E5EFEB]">
            پروفایل کاربری
          </DialogTitle>

          <DialogDescription class="text-sm text-[#718078] dark:text-[#A4B7AF]">
            مشاهده و مدیریت اطلاعات حساب کاربری
          </DialogDescription>
        </DialogHeader>

        <div
          v-if="currentProfile"
          class="space-y-6 px-6 py-6"
        >
          <!-- خلاصه پروفایل -->
          <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <div class="relative">
              <div class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[#eef6f2] bg-[#eef6f2] dark:border-white/10 dark:bg-[#29433b]">
                <img
                  v-if="previewAvatar"
                  :src="previewAvatar"
                  alt="تصویر پروفایل"
                  class="h-full w-full object-cover"
                />

                <UserRound
                  v-else
                  :size="42"
                  class="text-[#168b7b]"
                />
              </div>

              <label
                for="profile-avatar"
                class="absolute bottom-0 left-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#168b7b] text-white shadow-md dark:border-[#1d302b]"
                title="تغییر تصویر پروفایل"
              >
                <Camera :size="15" />

                <input
                  id="profile-avatar"
                  ref="avatarInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="hidden"
                  :disabled="isSaving"
                  @change="handleImageChange"
                />
              </label>
            </div>

            <div class="text-center sm:text-right">
              <h3 class="text-base font-bold text-[#183A35] dark:text-[#E5EFEB]">
                {{ fullName || currentProfile.username }}
              </h3>

              <p class="mt-1 text-sm text-[#718078] dark:text-[#A4B7AF]">
                {{ currentProfile.role }}
              </p>

              <p class="mt-2 text-xs text-gray-400">
                فرمت مجاز: JPG، PNG، WebP | حداکثر ۵ مگابایت
              </p>

              <p
                v-if="isReadingImage"
                class="mt-2 text-xs text-[#168b7b]"
              >
                در حال بارگذاری تصویر...
              </p>

              <button
                v-if="previewAvatar"
                type="button"
                :disabled="isSaving || isReadingImage"
                @click="removeAvatar"
                class="mt-2 text-xs font-medium text-red-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                حذف تصویر
              </button>
            </div>
          </div>

          <!-- تب‌ها -->
          <Tabs
            default-value="personal"
            dir="rtl"
            class="w-full"
          >
            <TabsList class="grid h-11 w-full grid-cols-2 rounded-xl bg-[#F4F7F5] p-1 dark:bg-[#263b34]">
              <TabsTrigger
                value="personal"
                class="rounded-lg"
              >
                اطلاعات شخصی
              </TabsTrigger>

              <TabsTrigger
                value="account"
                class="rounded-lg"
              >
                اطلاعات حساب
              </TabsTrigger>
            </TabsList>

            <!-- اطلاعات شخصی -->
            <TabsContent
              value="personal"
              class="mt-6 space-y-5"
            >
              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-semibold text-[#183A35] dark:text-[#E5EFEB]">
                    نام
                  </label>

                  <Input
                    v-model="firstName"
                    placeholder="نام خود را وارد کنید"
                    :disabled="isSaving"
                    class="h-11 rounded-xl"
                  />
                </div>

                <div class="space-y-2">
                  <label class="text-sm font-semibold text-[#183A35] dark:text-[#E5EFEB]">
                    نام خانوادگی
                  </label>

                  <Input
                    v-model="lastName"
                    placeholder="نام خانوادگی خود را وارد کنید"
                    :disabled="isSaving"
                    class="h-11 rounded-xl"
                  />
                </div>
              </div>
            </TabsContent>

            <!-- اطلاعات حساب -->
            <TabsContent
              value="account"
              class="mt-6 space-y-5"
            >
              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-semibold text-[#183A35] dark:text-[#E5EFEB]">
                    نام کاربری
                  </label>

                  <Input
                    :model-value="currentProfile.username"
                    readonly
                    class="h-11 rounded-xl bg-gray-50 dark:bg-white/5"
                  />
                </div>

                <div class="space-y-2">
                  <label class="text-sm font-semibold text-[#183A35] dark:text-[#E5EFEB]">
                    نقش کاربری
                  </label>

                  <Input
                    :model-value="currentProfile.role"
                    readonly
                    class="h-11 rounded-xl bg-gray-50 dark:bg-white/5"
                  />
                </div>
              </div>

              <p class="text-xs leading-6 text-gray-400">
                نام کاربری و نقش حساب توسط کاربر قابل تغییر نیستند.
              </p>
            </TabsContent>
          </Tabs>

          <!-- پیام‌ها -->
          <p
            v-if="errorMessage"
            role="alert"
            class="text-sm text-red-500"
          >
            {{ errorMessage }}
          </p>

          <p
            v-if="successMessage"
            role="status"
            class="text-sm text-green-600 dark:text-green-400"
          >
            {{ successMessage }}
          </p>

          <!-- دکمه‌های عملیات -->
          <div class="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 dark:border-white/10 sm:flex-row sm:justify-start">
            <Button
              type="button"
              :disabled="isSaving || isReadingImage"
              @click="saveProfile"
              class="h-11 rounded-xl bg-[#168b7b] px-6 text-white hover:bg-[#117568] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save
                :size="17"
                class="ml-2"
              />

              {{ isSaving ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
            </Button>

            <Button
              type="button"
              variant="outline"
              :disabled="isSaving"
              @click="cancelChanges"
              class="h-11 rounded-xl px-6"
            >
              <X
                :size="17"
                class="ml-2"
              />

              لغو تغییرات
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
