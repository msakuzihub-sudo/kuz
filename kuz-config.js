/* Supabase config — publishable (anon) key only. NEVER put the secret / service_role key here. */
window.KUZ_CONFIG = {
  url:  'https://iwljbeibqegzlndvxeta.supabase.co',
  anon: 'sb_publishable_zrSFUfK5QmegR7J3_LO2bQ_8Ol3N4kh',

  /* LIVE settings */
  maxViewers: 8,        // watazamaji wa juu kwa kila live (host anatuma video kwa kila mmoja)
  liveBitrate: 900000,  // bits/sec kwa kila mtazamaji
  turn: [
    /* Mitandao mingi ya simu inahitaji TURN server ili live ifike kwa kila mtu.
       Weka credentials zako hapa (mfano):
       {urls:'turn:YOUR-TURN-HOST:443?transport=tcp', username:'USER', credential:'PASS'} */
  ]
};
