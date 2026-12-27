var P = 'eAiSephbOzlza+5C';
var U = '147b0fc65bf7edd62c400b56';

window.KUZ_CONFIG = {
  url:  'https://iwljbeibqegzlndvxeta.supabase.co',
  anon: 'sb_publishable_zrSFUfK5QmegR7J3_LO2bQ_8Ol3N4kh',
  maxViewers: 8,
  liveBitrate: 900000,
  turn: [
    {urls:'turn:standard.relay.metered.ca:80', username:U, credential:P},
    {urls:'turn:standard.relay.metered.ca:80?transport=tcp', username:U, credential:P},
    {urls:'turn:standard.relay.metered.ca:443', username:U, credential:P},
    {urls:'turns:standard.relay.metered.ca:443?transport=tcp', username:U, credential:P}
  ]
};
