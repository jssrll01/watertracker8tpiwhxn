export const notifySupported = () => typeof window !== 'undefined' && 'Notification' in window
export const getPermission = () => (notifySupported() ? Notification.permission : 'unsupported')

export async function requestPermission() {
  if (!notifySupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch (e) {
    return Notification.permission
  }
}

export async function showNotification(title, body) {
  if (getPermission() !== 'granted') return false
  const opts = { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'wt-reminder' }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration()
      if (reg && reg.showNotification) {
        await reg.showNotification(title, opts)
        return true
      }
    }
  } catch (e) { /* fall through to the page Notification API */ }
  try {
    new Notification(title, opts)
    return true
  } catch (e) {
    return false
  }
}
