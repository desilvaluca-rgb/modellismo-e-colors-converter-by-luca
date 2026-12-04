# 🎨 Modellismo & Colors Converter by Luca

Applicazione web statica (pronta per **GitHub Pages** e uso locale offline) progettata per il modellismo statico, basata sul PDF **AK Real Colors Conversion Chart** (`tabella di conversione.pdf`, 251 colori completi).

## Funzionalità Principali

1. **Convertitore Colori (Acrilici vs Smalti / Enamels)**
   - Menu a tendina per scegliere l'azienda di partenza: **Humbrol**, **Model Master Enamel**, **AK Real Colors**, **Tamiya**, **Mr. Hobby (GSI)**, **Vallejo**, **Lifecolor**, **Hataka**, **Model Master Acryl**, oppure **BS / FS / RAL** e ricerca per nome.
   - Risultati divisi automaticamente tra **Acrilici** (distinti in *non ad acqua* e *ad acqua*) e **Smalti (Enamels)** con anteprima tinta (swatch) e collegamento diretto al calcolatore diluizioni.
   - Tabella completa consultabile e filtrabile.

2. **Calcolatore di Diluizione (10% • 20% • 30% • 40%)**
   - **Smalti (Enamels)** → Diluente: **White Spirit**
   - **Acrilici non ad acqua** → Diluente: **Alcool Isopropilico (IPA)**
   - **Acrilici ad acqua** → Avviso esplicito **NO Alcool Isopropilico / NO White Spirit**
   - Volumi preimpostati di colore puro: **10 ml, 5 ml, 3 ml, 2,5 ml** (+ volume personalizzato)
   - Strumenti di dosaggio: **Contagocce** (gocce), **Siringa da Insulina (1 ml = 100 UI)**, **Siringa da 2,5 ml**

3. **Appunti & Miscele Personalizzate**
   - Salvataggio locale (`localStorage`) di ricette e miscele con nome del colore, categoria e swatch tinta.
   - Azioni complete: **Salva, Cancella, Copia, Incolla, Svuota, Esporta (.TXT / .JSON), Importa (.JSON)**.

4. **Consultazione PDF & Documenti di Testo**
   - Carica qualsiasi file `.pdf`, `.txt`, `.md`, `.csv`, `.json`, `.html`, `.xml`, `.log` direttamente nel browser.
   - Lettura PDF con testo selezionabile e pulsante diretto **"Invia Selezione ad Appunti"**.

5. **Protezione con Password (SHA-256)**
   - Schermata di blocco all'avvio: nel codice pubblico viene salvato solo l'hash SHA-256 della password (mai in chiaro).

## Come cambiare la password

Apri `js/auth.js` e sostituisci il valore di `PASSWORD_HASH` con l'hash SHA-256 della tua password.
Puoi generarlo dalla console del browser con:
```js
AuthApp.sha256('LA_TUA_PASSWORD').then(console.log)
```
