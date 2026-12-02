/** Bot messages use WhatsApp *bold* and _italic_; on the web the words stay, the markers go. */
export const plain = (s: string) => s.replace(/\*([^*\n]+)\*/g, "$1").replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,!?])/g, "$1$2");
