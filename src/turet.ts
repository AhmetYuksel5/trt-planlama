/** Plandaki kaydın kimliği plandan ve kaynağından; kaynağın kimliği özetleniyor, yoksa kopya kopyası her gün uzardı. */
export const turet = (planId: string, kaynak: string) => {
  let h = 5381;
  for (let i = 0; i < kaynak.length; i++) h = ((h << 5) + h + kaynak.charCodeAt(i)) >>> 0;
  return `${planId}-${h.toString(36)}`;
};
