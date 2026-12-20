import { cards } from '#build/news-cards.mjs'

/** Stories of this build, newest first (drafts only in the local preview). Cards only: bodies load with a story page. */
export function useNews() {
  const { locale } = useLocale()
  const formatter = computed(
    () => new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR' : 'en-GB', { timeZone: 'Asia/Tehran', day: 'numeric', month: 'long', year: 'numeric' }),
  )
  const date = (iso: string) => formatter.value.format(new Date(iso))
  return { cards, date }
}
