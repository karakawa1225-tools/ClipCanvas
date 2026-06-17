import type { ElectronAPI } from '../types'

export function getElectronAPI(): ElectronAPI | undefined {
  return window.electronAPI
}

export function requireElectronAPI(): ElectronAPI {
  const api = getElectronAPI()
  if (!api) {
    throw new Error('Electron API is not available. Run the app with npm run dev.')
  }
  return api
}
