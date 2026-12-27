/** Lines shared by all pictures, so that they look drawn by one hand. */
export const INK = '#43352b'
export const line = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
export const thin = { ...line, strokeWidth: 1.1 } as const
export const WOOD = '#c98f55'
