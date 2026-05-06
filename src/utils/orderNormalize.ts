/** 订单列表/详情展示：统一 id、时间字符串、行金额与合计 */

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

export function formatDateTimeValue(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

/** 将 Mock 未渲染的模板、非法字符串转为可读时间 */
export function formatOrderDateTime(input: string | undefined | null): string {
  if (input == null || input === '') {
    return formatDateTimeValue(new Date())
  }
  const s = String(input).trim()
  if (s.includes('{{') || s.includes('}}') || s.includes('date(')) {
    return formatDateTimeValue(new Date())
  }
  const tryDate = new Date(s)
  if (!isNaN(tryDate.getTime())) {
    return formatDateTimeValue(tryDate)
  }
  return s
}

export function sumLineItems(items: any[] | undefined): number {
  if (!Array.isArray(items)) return 0
  return items.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0),
    0
  )
}

/** 合并 id/orderId，修正合计与行项目，过滤 Mock 时间模板 */
export function normalizeOrderRecord(raw: any): any {
  if (!raw || typeof raw !== 'object') return raw
  const id =
    raw.id != null && String(raw.id) !== ''
      ? String(raw.id)
      : raw.orderId != null && String(raw.orderId) !== ''
        ? String(raw.orderId)
        : ''
  const items = Array.isArray(raw.items)
    ? raw.items.map((it: any) => ({
        ...it,
        price: Number(it.price) || 0,
        quantity: Number(it.quantity) || 1
      }))
    : []
  const fromLines = sumLineItems(items)
  const totalRaw = Number(raw.totalPrice)
  const totalPrice =
    fromLines > 0 ? fromLines : (!isNaN(totalRaw) && totalRaw > 0 ? totalRaw : fromLines)

  const orderTime = formatOrderDateTime(
    raw.orderTime ?? raw.createTime ?? raw.payTime ?? raw.paymentTime
  )

  return {
    ...raw,
    id,
    orderId: id || String(raw.orderId ?? ''),
    items,
    totalPrice,
    orderTime
  }
}

/** 详情页：解析行项目（多种字段名） */
export function mapOrderLineItems(source: any): Array<{
  id?: number | string
  name: string
  quantity: number
  price: number
}> {
  if (!source) return []
  const list = Array.isArray(source.items)
    ? source.items
    : Array.isArray(source.orderItems)
      ? source.orderItems
      : []
  return list.map((item: any) => ({
    id: item.id ?? item.menuId,
    name: item.name ?? item.menuName ?? '商品',
    quantity: Number(item.quantity) || 1,
    price: Number(item.price) || 0
  }))
}
