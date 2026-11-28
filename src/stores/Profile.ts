
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import {
  saveAvatar,
  getAvatar,
  deleteAvatar,
} from '../lib/avatarStorage'

export interface UserProfile {
  id: number
  username: string
  firstName: string
  lastName: string
  role: string
  avatar: string | null
}

const STORAGE_KEY = 'mahya_profiles'

const initialProfiles: UserProfile[] = [
  {
    id: 1,
    username: 'admin',
    firstName: 'نیما',
    lastName: '',
    role: 'مدیر سیستم',
    avatar: null,
  },
  {
    id: 2,
    username: 'user01',
    firstName: 'علی',
    lastName: 'رضایی',
    role: 'کاربر عادی',
    avatar: null,
  },
]

export const useProfileStore = defineStore('profile', () => {
  const profiles = ref<UserProfile[]>([])
  const isLoaded = ref(false)
  const currentUserId = ref<number | null>(null)

  // جلوگیری از اجرای هم‌زمان چند بار تابع loadProfiles
  let loadPromise: Promise<void> | null = null

  // دریافت پروفایل حساب فعال
  const currentProfile = computed(() => {
    return (
      profiles.value.find(
        (profile) => profile.id === currentUserId.value,
      ) ?? null
    )
  })

  // ذخیره اطلاعات متنی پروفایل در localStorage
  function saveProfiles() {
    const profileData = profiles.value.map((profile) => ({
      ...profile,
      avatar: null,
    }))

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(profileData),
    )
  }

  // دریافت اطلاعات پروفایل و تصاویر ذخیره‌شده
  async function loadProfiles() {
    // اگر اطلاعات قبلاً بارگذاری شده باشند، نیازی به اجرای مجدد نیست
    if (isLoaded.value) return

    // اگر بارگذاری در حال انجام باشد، منتظر همان عملیات می‌مانیم
    if (loadPromise) return loadPromise

    loadPromise = (async () => {
      try {
        const savedProfiles = localStorage.getItem(STORAGE_KEY)

        if (savedProfiles) {
          profiles.value = JSON.parse(savedProfiles) as UserProfile[]
        } else {
          profiles.value = initialProfiles.map((profile) => ({
            ...profile,
          }))
        }

        // انتقال تصاویر قدیمی از localStorage به IndexedDB
        for (const profile of profiles.value) {
          if (profile.avatar) {
            await saveAvatar(profile.id, profile.avatar)
            profile.avatar = null
          }
        }

        // دریافت تصویر هر حساب از IndexedDB
        for (const profile of profiles.value) {
          profile.avatar = await getAvatar(profile.id)
        }

        // ذخیره اطلاعات متنی بدون تصویر در localStorage
        saveProfiles()

        // اعلام پایان موفقیت‌آمیز بارگذاری
        isLoaded.value = true
      } catch (error) {
        console.error('خطا در بارگذاری پروفایل‌ها:', error)

        if (!profiles.value.length) {
          profiles.value = initialProfiles.map((profile) => ({
            ...profile,
          }))
        }
      }
    })()

    try {
      await loadPromise
    } finally {
      loadPromise = null
    }
  }

  // تعیین حساب فعال
  function setCurrentUser(userId: number) {
    currentUserId.value = userId
  }

  // خروج از حساب فعال بدون حذف اطلاعات پروفایل
  function clearCurrentUser() {
    currentUserId.value = null
  }

  // ویرایش اطلاعات شخصی
  function updateProfile(
    data: Partial<Pick<UserProfile, 'firstName' | 'lastName'>>,
  ) {
    if (!currentProfile.value) return

    currentProfile.value.firstName =
      data.firstName ?? currentProfile.value.firstName

    currentProfile.value.lastName =
      data.lastName ?? currentProfile.value.lastName

    saveProfiles()
  }

  // ذخیره یا حذف تصویر پروفایل
  async function updateAvatar(avatar: string | null) {
    const profile = currentProfile.value

    if (!profile) return

    if (avatar) {
      await saveAvatar(profile.id, avatar)
    } else {
      await deleteAvatar(profile.id)
    }

    profile.avatar = avatar
  }

  return {
    profiles,
    isLoaded,
    currentUserId,
    currentProfile,
    loadProfiles,
    setCurrentUser,
    clearCurrentUser,
    updateProfile,
    updateAvatar,
  }
})
