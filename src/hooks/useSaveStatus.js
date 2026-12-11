import { useSyncExternalStore } from 'react'
import { getSaveStatus, subscribeSaveStatus } from '../utils/storage.js'

export default function useSaveStatus() {
  return useSyncExternalStore(subscribeSaveStatus, getSaveStatus, getSaveStatus)
}
