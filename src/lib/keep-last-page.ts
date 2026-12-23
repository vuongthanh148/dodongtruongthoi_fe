// Server only. A static page whose data came back empty (backend down) must not replace the last good copy:
// throwing makes Next keep serving the previous page. A build still passes with the backend asleep.
export function shouldKeepLastPage(missing: boolean, nodeEnv: string | undefined, phase: string | undefined): boolean {
  return missing && nodeEnv === 'production' && phase !== 'phase-production-build'
}

export function keepLastPage(missing: boolean, what: string): void {
  if (shouldKeepLastPage(missing, process.env.NODE_ENV, process.env.NEXT_PHASE)) {
    throw new Error(`${what} is empty (backend down?); keeping the last good page`)
  }
}
