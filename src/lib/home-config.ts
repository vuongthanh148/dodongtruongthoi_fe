// Which optional blocks the home page shows. Stored by the CMS (/admin/home) as JSON in the settings key below.
// Pure (no '@/' imports) for `node --test`. Anything missing or broken means "show": a bad value never empties the page.

export const HOME_CONFIG_KEY = 'home_config'

export interface HomeConfig {
  sizePicker: boolean
  customerPhotos: boolean
  craftSteps: boolean
}

export const DEFAULT_HOME_CONFIG: HomeConfig = { sizePicker: true, customerPhotos: true, craftSteps: true }

export function parseHomeConfig(raw: unknown): HomeConfig {
  let saved: Record<string, unknown> = {}
  if (typeof raw === 'string') {
    try {
      const value: unknown = JSON.parse(raw)
      if (value && typeof value === 'object') saved = value as Record<string, unknown>
    } catch {
      // Not JSON: keep the defaults.
    }
  }
  return {
    sizePicker: saved.sizePicker !== false,
    customerPhotos: saved.customerPhotos !== false,
    craftSteps: saved.craftSteps !== false,
  }
}
