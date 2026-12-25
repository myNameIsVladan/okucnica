import { getSecret } from 'astro:env/server'
import type { APIRoute } from 'astro'
import { krozResend, napraviPrijem } from '../../server/prijem'

export const prerender = false

const kljuc = getSecret('RESEND_API_KEY')
const prima = getSecret('UPIT_PRIMA')
const salje = getSecret('UPIT_SALJE')

const primi = napraviPrijem({
  sajt: getSecret('SAJT_ADRESA') ?? 'http://localhost:4660',
  prima: prima ?? '',
  salje: salje ?? '',
  // bez podešavanja sajt je demo: upit se provjeri, ne šalje se nikome, a kupcu to i piše
  posalji: kljuc && prima && salje ? krozResend(kljuc) : null,
})

// Iza posrednika (Caddy) prava adresa kupca je posljednja u X-Forwarded-For; bez posrednika se to zaglavlje ne gleda.
const izaPosrednika = getSecret('IZA_POSREDNIKA') === 'da'

export const POST: APIRoute = ({ request, clientAddress }) => {
  const prava = izaPosrednika ? request.headers.get('x-forwarded-for')?.split(',').pop()?.trim() : undefined
  return primi(request, prava || clientAddress)
}
