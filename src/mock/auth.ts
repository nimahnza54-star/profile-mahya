
export interface MockUser {
  id: number
  username: string
  fullName: string
  role: string
}

interface MockAccount extends MockUser {
  password: string
}

interface LoginResult {
  success: boolean
  message: string
  user?: MockUser
}

// اطلاعات اولیه حساب‌های آزمایشی
const mockAccounts: MockAccount[] = [
  {
    id: 1,
    username: 'Nima',
    password: 'Nima123',
    fullName: 'نیما',
    role: 'مدیر سیستم',
  },
  {
    id: 2,
    username: 'Ali',
    password: 'Ali123',
    fullName: 'علی رضایی',
    role: 'کاربر عادی',
  },
]

const STORAGE_KEY = 'mahya_user'

// ذخیره اطلاعات کاربر در Session Storage
function saveSession(user: MockUser): boolean {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(user),
    )

    return true
  } catch (error) {
    console.error('خطا در ذخیره نشست کاربر:', error)
    return false
  }
}

// حذف اطلاعات نشست
function clearSession(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('خطا در حذف نشست کاربر:', error)
  }
}

// ورود به حساب کاربری
export function login(
  username: string,
  password: string,
): LoginResult {
  const account = mockAccounts.find(
    (item) =>
      item.username === username &&
      item.password === password,
  )

  if (!account) {
    return {
      success: false,
      message: 'نام کاربری یا رمز عبور اشتباه است.',
    }
  }

  // فقط اطلاعات هویتی ذخیره می‌شوند؛ نه رمز عبور
  const userData: MockUser = {
    id: account.id,
    username: account.username,
    fullName: account.fullName,
    role: account.role,
  }

  const isSaved = saveSession(userData)

  if (!isSaved) {
    return {
      success: false,
      message: 'ذخیره وضعیت ورود با مشکل مواجه شد.',
    }
  }

  return {
    success: true,
    message: 'ورود با موفقیت انجام شد.',
    user: userData,
  }
}

// دریافت کاربر واردشده
export function getCurrentUser(): MockUser | null {
  try {
    const userData = sessionStorage.getItem(STORAGE_KEY)

    if (!userData) return null

    const parsedUser: unknown = JSON.parse(userData)

    // بررسی ساختار اطلاعات دریافتی
    if (
      typeof parsedUser !== 'object' ||
      parsedUser === null ||
      !('id' in parsedUser) ||
      typeof parsedUser.id !== 'number'
    ) {
      clearSession()
      return null
    }

    // پیدا کردن حساب معتبر بر اساس شناسه
    const account = mockAccounts.find(
      (item) => item.id === parsedUser.id,
    )

    if (!account) {
      clearSession()
      return null
    }

    // برگرداندن اطلاعات اصلی حساب، نه اطلاعات دست‌کاری‌شده Session
    return {
      id: account.id,
      username: account.username,
      fullName: account.fullName,
      role: account.role,
    }
  } catch (error) {
    console.error('خطا در دریافت اطلاعات کاربر:', error)

    clearSession()
    return null
  }
}

// خروج از حساب کاربری
export function logout(): void {
  clearSession()
}
