# ⬡ HUB de Ferramentas

Portal centralizador de mini-ferramentas web desenvolvidas por Mateus Mota.  
Hospedado via **GitHub Pages** em `https://mateusm23.github.io/HUB`.

---

## Estrutura

```
HUB/
├── index.html              ← Portal do usuário (acesso por token)
├── admin.html              ← Painel admin (senha master)
├── data/
│   └── ferramentas.json    ← Base de dados (ferramentas + usuários)
├── assets/
│   ├── style.css           ← Design system compartilhado
│   └── hub.js              ← Utilitários compartilhados
└── README.md
```

---

## Deploy no GitHub Pages

1. Crie o repositório `mateusm23/HUB` no GitHub
2. Faça commit de todos os arquivos na branch `main`
3. Em **Settings → Pages**, selecione `main` / `/ (root)` como source
4. Aguarde 1–2 minutos — o site estará em `https://mateusm23.github.io/HUB`

---

## Como usar

### Acessar o painel admin

Abra `https://mateusm23.github.io/HUB/admin.html`  
Senha: `hub2026`  
*(altere `SENHA_MASTER` no `admin.html` antes do deploy)*

### Cadastrar uma nova ferramenta

1. No painel admin, clique em **+ Nova Ferramenta**
2. Preencha: ID (slug), nome, descrição, repo, URL, categoria, ícone
3. Salve — a ferramenta aparece na tabela imediatamente

### Adicionar um usuário a uma ferramenta

1. Na linha da ferramenta, clique no botão **👥**
2. Informe o nome (e opcionalmente o e-mail) do usuário
3. Clique em **+ Adicionar** — o token é gerado automaticamente e o link é copiado
4. Envie o link para o usuário via WhatsApp/e-mail

### Gerar link de acesso

Cada link segue o formato:
```
https://mateusm23.github.io/HUB?token=<token>
```
O usuário vê apenas as ferramentas às quais foi autorizado.

### Publicar alterações

Os dados vivem no `localStorage` do seu navegador enquanto você trabalha.  
Para torná-los permanentes:

1. No painel admin, clique em **↓ Exportar JSON**
2. Substitua `data/ferramentas.json` pelo arquivo baixado
3. Faça `git commit` + `git push`
4. Em 1–2 minutos o portal reflete as mudanças para todos os usuários

---

## Rastreamento de acessos

- **CountAPI** (`api.countapi.xyz`) contabiliza hits globais por ferramenta
- **localStorage** do navegador armazena o log detalhado (ferramenta, token, data, referrer)  
  *Como o site é estático, logs de outros usuários só aparecem no admin se acessados no mesmo dispositivo*

---

## Segurança

O acesso é protegido por **obscuridade de token** — adequado para uso interno.  
Para segurança adicional, troque a senha master periodicamente editando `SENHA_MASTER` em `admin.html`.

---

## Tecnologias

- HTML / CSS / JavaScript puro — sem frameworks, sem build step
- Google Fonts (Sora + JetBrains Mono)
- CountAPI para contadores públicos
- 100% estático — GitHub Pages ready
