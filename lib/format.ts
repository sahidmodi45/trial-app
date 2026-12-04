// "+919876543210" -> "+91 98765 43210". Anything unexpected is shown as stored.
export function formatPhone(phone: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(phone)
  return m ? `+91 ${m[1]} ${m[2]}` : phone
}

// Whole rupees with Indian grouping: 125000 -> "₹1,25,000".
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

// Takes 'YYYY-MM-DD' or a timestamp. Always IST, so a date never shifts a day
// for someone whose phone or server is set to another timezone.
export function formatDate(value: string, options?: Intl.DateTimeFormatOptions): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00+05:30`) : new Date(value)
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date)
}

// "14:30:00" or "14:30" -> "2:30 pm".
export function formatTime(value: string): string {
  const m = /^(\d{2}):(\d{2})/.exec(value)
  if (!m) return value
  const hours = Number(m[1])
  const suffix = hours >= 12 ? "pm" : "am"
  return `${hours % 12 || 12}:${m[2]} ${suffix}`
}

// Today's date in India as 'YYYY-MM-DD', whatever timezone the server runs in.
export function todayIST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())
}

// "5 min ago", "3 h ago", or a date for anything older than a day.
export function formatAgo(value: string): string {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`
  return formatDate(value)
}

// wa.me wants digits only: "+919876543210" -> "919876543210".
export function whatsappLink(phone: string, text?: string): string {
  const base = `https://wa.me/${phone.replace(/\D/g, "")}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}
