interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_UPLOADCARE_PUBLIC_KEY: string
  readonly VITE_ADMIN_TELEGRAM_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
