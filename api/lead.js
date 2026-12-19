// Recebe os dados da etapa 1 e envia para o Telegram.
// O token fica só aqui no servidor (variáveis de ambiente), nunca na página.
module.exports = async (req, res) => {
  // libera o envio a partir de qualquer site onde a página estiver hospedada
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return res.status(500).json({ ok: false, error: 'config' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
  const name = clean(b.name, 80);
  const whatsapp = clean(b.whatsapp, 20);
  const ads = clean(b.ads, 5);
  const digits = whatsapp.replace(/\D/g, '');

  if (name.length < 2 || digits.length < 10 || digits.length > 11 || !['Sim', 'Não'].includes(ads)) {
    return res.status(400).json({ ok: false, error: 'dados' });
  }

  const when = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const text = [
    'Novo lead - Tráfego Definitivo',
    '',
    'Nome: ' + name,
    'WhatsApp: ' + whatsapp,
    'Já investiu em anúncios: ' + ads,
    'Horário: ' + when,
    '',
    'Chamar: https://wa.me/55' + digits
  ].join('\n');

  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text })
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'telegram' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'rede' });
  }
};
