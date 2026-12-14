/* ==========================================================
   CONFIGURACIÓN — edite solo este archivo.
   Los datos están en Supabase → Project Settings → API:
     - supabaseUrl: "Project URL"
     - supabaseKey: la clave pública "anon" / "publishable"
       (NUNCA la "service_role" / "secret").
   Después de editarlo ejecute: npm run build
   ========================================================== */
window.CANASTAS_CONFIG = {
  supabaseUrl: 'https://yogcfasjmdnceklfycfb.supabase.co/',
  supabaseKey: 'sb_publishable_oVTSSRd6q89fFOn8RGbrIA_XfuHbY8p',

  // Días de historial que guarda cada equipo para trabajar sin conexión
  diasHistorial: 40,

  // Cada cuántos segundos se envían pendientes y se traen los cambios de otros equipos
  segundosSync: 60
};
