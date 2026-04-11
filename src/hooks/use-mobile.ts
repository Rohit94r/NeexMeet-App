import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(false)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    const checkIsMobile = () => {
      const isWindowMobile = window.innerWidth < MOBILE_BREAKPOINT
      // @ts-expect-error - Capacitor might not be typed globally
      const isCapacitor = typeof window !== 'undefined' && !!(window as { Capacitor?: { isNative?: boolean } }).Capacitor
      const isStandalone = typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches
      
      setIsMobile(isWindowMobile || isCapacitor || isStandalone)
    }

    mql.addEventListener("change", checkIsMobile)
    checkIsMobile()
    
    return () => mql.removeEventListener("change", checkIsMobile)
  }, [])

  return isMobile
}
