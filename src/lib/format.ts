const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const formatPrice = (n: number) => money.format(n)
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`
