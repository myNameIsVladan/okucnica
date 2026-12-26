import type { PunaKuca } from '../tipovi'
import { breza } from './breza'
import { dunja } from './dunja'
import { lipa } from './lipa'
import { orah } from './orah'

/** Pune kuće: svaka ima svoju stranicu, osnovu i obilazak. */
export const KUCE: Record<string, PunaKuca> = { lipa, dunja, orah, breza }
