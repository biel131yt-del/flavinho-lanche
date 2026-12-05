/**
 * Configura��o de taxa por bairro. Cadastre aqui apenas valores confirmados pela loja.
 * Exemplo: 'Centro': 5.00
 */
export const deliveryFeesByNeighborhood: Record<string, number> = {}

const normalizeNeighborhood = (name: string) => name
  .trim()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')

export function getDeliveryFee(neighborhood: string): number | null {
  const requested = normalizeNeighborhood(neighborhood)
  if (!requested) return null
  const matchingEntry = Object.entries(deliveryFeesByNeighborhood).find(([area]) => normalizeNeighborhood(area) === requested)
  return matchingEntry?.[1] ?? null
}

