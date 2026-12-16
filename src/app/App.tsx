import { useEffect, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { FriendsProvider } from '@/friends/FriendsProvider'
import { AwardsProvider } from '@/awards/AwardsProvider'
import { BodyProvider } from '@/body/BodyProvider'
import { FoodProvider } from '@/food/FoodProvider'
import { LanguageSync } from '@/i18n/language'
import { SettingsSync } from '@/settings/SettingsSync'
import { ToastProvider } from './Toast'
import { AppRoutes } from './routes'
import { BASE_PATH } from './site'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <DataProvider>
        <FriendsProvider>
          <AwardsProvider>
            <BodyProvider>
              <FoodProvider>
                <ToastProvider>
                  <LanguageSync />
                  <SettingsSync />
                  {children}
                </ToastProvider>
              </FoodProvider>
            </BodyProvider>
          </AwardsProvider>
        </FriendsProvider>
      </DataProvider>
    </AuthProvider>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// The data router lets the workout player block real browser history navigation.
// Create it lazily so the static prerenderer can still import AppProviders.
let router: ReturnType<typeof createBrowserRouter> | undefined

export function App() {
  router ??= createBrowserRouter([{ path: '*', element: <><ScrollToTop /><AppRoutes /></> }], {
    basename: BASE_PATH || undefined,
  })
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
