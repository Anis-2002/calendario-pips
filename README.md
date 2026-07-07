# Calendario Pips — FX Finance VIP

Sito statico + funzione serverless, pronto per il deploy su Netlify.
I dati (pips giornalieri, obiettivo mensile) sono salvati su **Netlify Blobs**,
quindi restano persistenti e accessibili da qualsiasi dispositivo (PC, telefono),
senza dipendere da questa chat.

## Struttura del progetto

```
netlify-project/
├── netlify.toml                  # config: cartella funzioni + redirect /api/*
├── package.json                  # dipendenza @netlify/blobs
├── netlify/functions/pips-data.js  # funzione che legge/scrive su Netlify Blobs
└── public/index.html             # il calendario (frontend)
```

## Come mettere online (metodo consigliato: Git + Netlify)

Netlify Blobs richiede che il sito sia **collegato a un deploy con build**
(non il semplice drag-and-drop di una cartella), perché deve buildare anche
la funzione serverless. Il modo più semplice è tramite un repository Git.

1. **Crea un repository** (es. su GitHub) e carica dentro tutta questa cartella
   `netlify-project` (compreso `netlify.toml`, `package.json`, `netlify/`, `public/`).

2. Vai su [app.netlify.com](https://app.netlify.com) → **Add new site** →
   **Import an existing project** → collega il repository appena creato.

3. Netlify rileva automaticamente `netlify.toml`:
   - Build command: lascia vuoto (non serve build, solo installazione dipendenze)
   - Publish directory: `public` (già impostato nel toml)
   - Functions directory: `netlify/functions` (già impostato nel toml)

4. Clicca **Deploy site**. Netlify installerà `@netlify/blobs` da solo e
   pubblicherà sia il sito che la funzione.

5. Fatto — il sito è online su un dominio tipo `nome-a-caso.netlify.app`.
   Puoi rinominarlo da **Site settings → Change site name**, o collegare
   un dominio tuo.

## Alternativa: Netlify CLI (senza Git)

Se preferisci non usare GitHub, puoi installare la Netlify CLI sul tuo computer
e fare il deploy direttamente da questa cartella:

```bash
npm install -g netlify-cli
cd netlify-project
npm install
netlify deploy --prod
```

La CLI ti chiederà di autenticarti (si apre il browser) e di scegliere/creare
un sito. Il comando `--prod` pubblica direttamente in produzione, funzione
compresa.

## Note su Netlify Blobs

- Non serve configurare nessuna variabile d'ambiente per Netlify Blobs: quando
  gira dentro un sito Netlify (o tramite `netlify dev`/`netlify deploy`), la
  funzione ha accesso automatico allo store.
- Tutti i dati sono salvati in un unico store chiamato `pips-calendar`, con
  chiavi tipo `pips-month:2026-07` (i pips del mese) e `settings` (l'obiettivo
  mensile). Sono privati al tuo sito, nessun altro può leggerli.
- Il piano gratuito di Netlify (Starter) include Netlify Blobs senza costi
  aggiuntivi per un utilizzo di questo tipo (pochi KB di dati testuali).

## Test in locale prima del deploy (opzionale)

```bash
npm install -g netlify-cli
cd netlify-project
npm install
netlify dev
```

Apre il sito su `http://localhost:8888` con la funzione già funzionante e
Netlify Blobs emulato in locale.
