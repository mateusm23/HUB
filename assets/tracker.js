/**
 * HUB Tracker — inclua em cada ferramenta filha com:
 *
 *   <script src="https://mateusm23.github.io/HUB/assets/tracker.js"
 *           data-tool="id-da-ferramenta"></script>
 *
 * O atributo `data-tool` deve ser o ID da ferramenta cadastrada no HUB
 * (ex: "acompanhamento", "sst-check-pro", "relatorios").
 */
(function () {
  const script = document.currentScript;
  const toolId = script && script.dataset.tool;
  if (!toolId) return;

  const NS      = 'mateusm23hub';
  const today   = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  // Contador total da ferramenta
  fetch(`https://api.countapi.xyz/hit/${NS}/${toolId}`).catch(() => {});

  // Contador diário  (chave: "acompanhamento-20260515")
  fetch(`https://api.countapi.xyz/hit/${NS}/${toolId}-${today}`).catch(() => {});

  // Log no localStorage — funciona porque todos os repos de mateusm23 compartilham
  // o mesmo domínio (mateusm23.github.io), portanto o mesmo localStorage.
  try {
    const key  = 'hub_logs';
    const logs = JSON.parse(localStorage.getItem(key) || '[]');
    logs.unshift({
      ferramenta: toolId,
      token:      '',
      timestamp:  new Date().toISOString(),
      referrer:   document.referrer || '',
      via:        'tracker'
    });
    localStorage.setItem(key, JSON.stringify(logs.slice(0, 1000)));
  } catch (_) {}
})();
