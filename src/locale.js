const labels = {
  en: ['Today', 'Day', '4 days', 'Week', 'Month', 'Previous', 'Next', 'Calendars', 'Close', 'Untitled'],
  nl: ['Vandaag', 'Dag', '4 dagen', 'Week', 'Maand', 'Vorige', 'Volgende', 'Agenda’s', 'Sluiten', 'Zonder titel'],
  de: ['Heute', 'Tag', '4 Tage', 'Woche', 'Monat', 'Zurück', 'Weiter', 'Kalender', 'Schließen', 'Ohne Titel'],
  fr: ["Aujourd’hui", 'Jour', '4 jours', 'Semaine', 'Mois', 'Précédent', 'Suivant', 'Calendriers', 'Fermer', 'Sans titre'],
  es: ['Hoy', 'Día', '4 días', 'Semana', 'Mes', 'Anterior', 'Siguiente', 'Calendarios', 'Cerrar', 'Sin título']
}

export function localize (locale, overrides) {
  const keys = ['today', 'day', 'days4', 'week', 'month', 'previous', 'next', 'calendars', 'close', 'untitled']
  const values = labels[locale.split('-')[0].toLowerCase()] || labels.en
  const text = Object.fromEntries(keys.map((key, index) => [key, values[index]]))
  const format = options => new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...options })
  const info = Intl.Locale && new Intl.Locale(locale)
  const week = info && (info.getWeekInfo ? info.getWeekInfo() : info.weekInfo)
  const region = info && info.maximize().region
  return {
    text: { ...text, ...overrides },
    firstDay: week ? week.firstDay % 7 : ['US', 'CA', 'JP', 'AU', 'BR'].includes(region) ? 0 : 1,
    date: format({ day: 'numeric', month: 'short', year: 'numeric' }),
    month: format({ month: 'long', year: 'numeric' }),
    weekday: format({ weekday: 'short' }),
    day: format({ day: 'numeric' }),
    time: format({ hour: 'numeric', minute: '2-digit' })
  }
}
