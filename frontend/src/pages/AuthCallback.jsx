import { useEffect } from 'react'

function AuthCallback() {
  useEffect(() => {

    console.log('aa gya')
    console.log('=== AuthCallback Component Loaded ===')
    console.log('Current URL:', window.location.href)
    console.log('Search params:', window.location.search)
    
    // Extract token from URL parameters
    const urlParams = new URLSearchParams(window.location.search)
    const token = urlParams.get('token')
    
    console.log('Extracted token:', token ? `${token.substring(0, 50)}...` : 'NULL')
    console.log('Token length:', token ? token.length : 0)
    
    if (token && token.length > 10) {
      console.log('✅ Valid token found - storing in localStorage')
      localStorage.setItem('token', token)
      
      // Verify storage
      const storedToken = localStorage.getItem('token')
      console.log('✅ Token stored successfully:', storedToken ? 'YES' : 'NO')
      
      // Add a small delay to ensure localStorage is written
      setTimeout(() => {
        console.log('🔄 Redirecting to main app...')
        window.location.replace('/')
      }, 500)
    } else {
      console.log('❌ No valid token found')
      console.log('URL params object:', Object.fromEntries(urlParams))
      setTimeout(() => {
        console.log('🔄 Redirecting to error page...')
        window.location.replace('/auth/error')
      }, 500)
    }
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  )
}

export default AuthCallback
