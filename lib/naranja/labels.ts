/**
 * Texts the Naranja patterns bring by themselves (buttons, accessible names, 404), in the site's
 * language. A language without a translation here gets English. A component prop still wins.
 */
import { site } from '@/lib/site/config'

const pt = {
  skip: 'Pular para o conteúdo',
  gallery: 'Galeria de imagens',
  previousImage: 'Imagem anterior',
  nextImage: 'Próxima imagem',
  close: 'Fechar',
  openMenu: 'Abrir menu',
  closeMenu: 'Fechar menu',
  nextPage: 'Próxima página',
  nextPageProgress: 'Progresso até a próxima página',
  cookies: 'Consentimento de cookies',
  cookieSettings: 'Configurações de cookies',
  send: 'Enviar',
  sent: 'Recebemos sua mensagem. Obrigado!',
  sendError: 'Não foi possível enviar agora. Tente novamente em instantes.',
  notFound: 'Página não encontrada',
  notFoundHint: 'O endereço pode ter mudado ou não existe mais.',
  backTo: 'Voltar para o início de',
  honeypot: 'Não preencha',
}

export type Labels = typeof pt

const en: Labels = {
  skip: 'Skip to content',
  gallery: 'Image gallery',
  previousImage: 'Previous image',
  nextImage: 'Next image',
  close: 'Close',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  nextPage: 'Next page',
  nextPageProgress: 'Progress to the next page',
  cookies: 'Cookie consent',
  cookieSettings: 'Cookie settings',
  send: 'Send',
  sent: 'Message sent. Thank you!',
  sendError: 'We could not send it right now. Please try again in a moment.',
  notFound: 'Page not found',
  notFoundHint: 'The address may have changed or no longer exists.',
  backTo: 'Back to the home page of',
  honeypot: 'Leave this field empty',
}

const es: Labels = {
  skip: 'Saltar al contenido',
  gallery: 'Galería de imágenes',
  previousImage: 'Imagen anterior',
  nextImage: 'Imagen siguiente',
  close: 'Cerrar',
  openMenu: 'Abrir menú',
  closeMenu: 'Cerrar menú',
  nextPage: 'Página siguiente',
  nextPageProgress: 'Progreso hasta la página siguiente',
  cookies: 'Consentimiento de cookies',
  cookieSettings: 'Configuración de cookies',
  send: 'Enviar',
  sent: 'Mensaje enviado. ¡Gracias!',
  sendError: 'No se pudo enviar ahora. Inténtalo de nuevo en unos instantes.',
  notFound: 'Página no encontrada',
  notFoundHint: 'La dirección puede haber cambiado o ya no existe.',
  backTo: 'Volver al inicio de',
  honeypot: 'No completar',
}

export const labelsFor = (language: string): Labels =>
  ({ pt, en, es })[language.toLowerCase().split(/[-_]/)[0] as 'pt'] ?? en

export const labels = labelsFor(site.idioma)
