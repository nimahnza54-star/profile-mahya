
interface MockUser {
  id: number
  username: string
  fullName: string
  role: string
}

interface LoginResult {
  success: boolean
  message: string
  user?: MockUser
}

// اطلاعات کاربر آزمایشی
const mockUser = {
  id: 1,
  username: 'admin',
  password: 'mahya123',
  fullName: 'مدیر سیستم',
  role: 'admin',
}

const STORAGE_KEY = 'mahya_user'

// بررسی اطلاعات ورود
export function login(
  username: string,
  password: string,
  rememberMe: boolean,
): LoginResult {
  if (
    username !== mockUser.username ||
    password !== mockUser.password
  ) {
    return {
      success: false,
      message: 'نام کاربری یا رمز عبور اشتباه است.',
    }
  }

  // اطلاعاتی که قرار است ذخیره شوند
  const userData: MockUser = {
    id: mockUser.id,
    username: mockUser.username,
    fullName: mockUser.fullName,
    role: mockUser.role,
  }

  const sessionData = JSON.stringify(userData)

  // انتخاب محل ذخیره بر اساس گزینه مرا به خاطر بسپار
  if (rememberMe) {
    localStorage.setItem(STORAGE_KEY, sessionData)
    sessionStorage.removeItem(STORAGE_KEY)
  } else {
    sessionStorage.setItem(STORAGE_KEY, sessionData)
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    success: true,
    message: 'ورود با موفقیت انجام شد.',
    user: userData,
  }
}

// دریافت اطلاعات کاربر واردشده
export function getCurrentUser(): MockUser | null {
  const userData =
    localStorage.getItem(STORAGE_KEY) ||
    sessionStorage.getItem(STORAGE_KEY)

  if (!userData) return null

  try {
    return JSON.parse(userData) as MockUser
  } catch {
    return null
  }
}

// خروج از حساب کاربری
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY)
  sessionStorage.removeItem(STORAGE_KEY)
}
