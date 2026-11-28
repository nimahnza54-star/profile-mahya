
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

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

  const currentUserId = ref<number | null>(null)

  const currentProfile = computed(() => {
    return profiles.value.find(
      (profile) => profile.id === currentUserId.value,
    ) ?? null
  })

  function loadProfiles() {
    try {
      const savedProfiles = localStorage.getItem(STORAGE_KEY)

      if (savedProfiles) {
        profiles.value = JSON.parse(savedProfiles) as UserProfile[]
      } else {
        profiles.value = initialProfiles.map((profile) => ({ ...profile }))
        saveProfiles()
      }
    } catch {
      profiles.value = initialProfiles.map((profile) => ({ ...profile }))
      saveProfiles()
    }
  }

  function saveProfiles() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(profiles.value),
    )
  }

  function setCurrentUser(userId: number) {
    currentUserId.value = userId

    if (!profiles.value.length) {
      loadProfiles()
    }
  }

  function updateProfile(data: Partial<Pick<UserProfile, 'firstName' | 'lastName'>>) {
    if (!currentProfile.value) return

    currentProfile.value.firstName = data.firstName ?? currentProfile.value.firstName
    currentProfile.value.lastName = data.lastName ?? currentProfile.value.lastName

    saveProfiles()
  }

  function updateAvatar(avatar: string | null) {
    if (!currentProfile.value) return

    currentProfile.value.avatar = avatar
    saveProfiles()
  }

  return {
    profiles,
    currentUserId,
    currentProfile,
    loadProfiles,
    setCurrentUser,
    updateProfile,
    updateAvatar,
  }
})
