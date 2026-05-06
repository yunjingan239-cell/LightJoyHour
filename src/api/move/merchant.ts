// src/api/move/merchant.ts
export interface MerchantResponse {
  CODE: number
  MESSAGE: string
  DATA: any
}

export const getMerchantPhone = async (): Promise<MerchantResponse> => {
  const response = await fetch(`${import.meta.env.VITE_APP_BASE_API}/merchant/phone`)
  return await response.json()
}
