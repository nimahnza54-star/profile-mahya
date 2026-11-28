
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
    username: 'admin',
    password: 'mahya123',
    fullName: 'نیما',
    role: 'مدیر سیستم',
  },
  {
    id: 2,
    username: 'user01',
    password: 'user123',
    fullName: 'علی رضایی',
    role: 'کاربر عادی',
  },
]

const STORAGE_KEY = 'mahya_user'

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

  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(userData),
  )

  return {
    success: true,
    message: 'ورود با موفقیت انجام شد.',
    user: userData,
  }
}

// دریافت کاربر واردشده
export function getCurrentUser(): MockUser | null {
  const userData = sessionStorage.getItem(STORAGE_KEY)

  if (!userData) return null

  try {
    const user = JSON.parse(userData) as MockUser

    // اعتبارسنجی شناسه حساب در فهرست حساب‌های آزمایشی
    const accountExists = mockAccounts.some(
      (account) => account.id === user.id,
    )

    if (!accountExists) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }

    return user
  } catch {
    sessionStorage.removeItem(STORAGE_KEY)
    return null
  }
}

// خروج از حساب کاربری
export function logout(): void {
  sessionStorage.removeItem(STORAGE_KEY)
}