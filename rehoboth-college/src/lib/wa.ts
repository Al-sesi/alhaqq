/** Shared by server and client — must not import server-only modules. */
export function waLink(contact: { whatsapp: string }, message: string) {
  return `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
