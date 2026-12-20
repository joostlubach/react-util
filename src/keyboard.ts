export function isMac() {
  return 'navigator' in globalThis && navigator.userAgent.toUpperCase().includes('MAC')
}

export function isWindows() {
  return 'navigator' in globalThis && navigator.userAgent.toUpperCase().includes('WINDOWS')
}

export function isModifierKeyPressed(event: Event) {
  const check = (prop: string) => {
    if (typeof (event as any)[prop] === 'boolean') {
      return (event as any)[prop]
    } else {
      return false
    }
  }

  if (isMac()) {
    return check('metaKey')
  } else {
    return check('ctrlKey')
  }
}