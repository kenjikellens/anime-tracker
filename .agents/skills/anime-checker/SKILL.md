---
name: anime-checker
description: >-
  Controleert bijgehouden anime franchises op nieuwe seizoenen, films, OVA's, ONA's, statuswijzigingen (Airing/Upcoming) en data-integriteit (juistheid van items, titels, types en aantallen). Gebruik bij /anime-checker of bij controle op updates of foutieve data.
---

# Anime Release Checker

Deze skill controleert alle bijgehouden franchises op nieuwe releases (seizoenen, films, OVA's, specials) en actuele release-statussen. Bestaande metadata en kijkgegevens blijven ongewijzigd.

---

## Communicatiestijl & Toon
- **Natuurlijk & beknopt**: Praat in normale, heldere taal zonder stijve bureaucratische termen of robotachtige headers.
- **Duidelijk overzicht**: Toon wijzigingen of voortgang in een vlot en overzichtelijk lijstje.
- **Geen onnodige dramatiek**: Rapporteer direct wat er gevonden is of dat alles up-to-date is.

---

## 1. Belangrijke Regels & Statuscodes

### Statuscodes
* **Parent Anime** (`data/data.json`): Mag alleen kijkstatus hebben:
  * `-1` = **Te bekijken** (To Watch)
  * `0` = **Bezig met kijken** (Watching)
  * `1` = **Bekeken** (Watched)
* **Items** (`data/data.json`): Mogen zowel kijkstatus als release-status hebben:
  * `-1`, `0`, `1`
  * `2` = **Upcoming** (aangekondigd, nog niet uitgezonden)
  * `3` = **Airing** (huidig bezig met uitzenden)

### Kernregels
1. Geef een parent anime **nooit** status `2` of `3`.
2. Gebruik nooit `"New"` als statuswaarde.
3. Gebruik geen browser / DOM om wijzigingen te controleren; vraag de gebruiker om te verifiëren in de UI.
4. Gebruik altijd **Engelse titels** in `data/data.json`.
5. **Bronnenvolgorde**: Zoek eerst op officiële kanalen van franchise, studio, producent of omroep en bij betrouwbare anime-nieuwsbronnen. AniList en MAL zijn aanvullende bronnen; ze kunnen achterlopen of foutieve relaties tonen. Een officieel bevestigde release mag worden toegevoegd, ook als AniList die nog niet kent. Een relatie in AniList alleen bewijst niet dat een titel bij de franchise hoort.
6. **Bestaande gegevens beschermen**: Bewerk of vervang geen bestaande titels, types, episodeaantallen, ratings, parent-statussen, bekeken afleveringen of andere bestaande velden. Voeg alleen geverifieerde nieuwe franchise-items toe en wijzig alleen de release-status van een bestaand item dat `Upcoming`/`Airing` (`2`/`3`) is.
7. **Bekijk eerst de bestaande data**: Lees altijd eerst het huidige anime-object in `data/data.json` vóórdat je online zoekt.
8. **Controleer iedere franchise, ongeacht kijkstatus**: Sla geen franchise over vanwege parent status `1` of omdat alle items bekeken zijn. Zoek altijd naar nieuwe seizoenen, films en andere franchise-items.
9. **Stap-voor-stap afhandelen**: Doorloop de lijst rustig per anime zodat data consistent blijft.

### Regels voor Airing & Upcoming items
- **Airing (status `3`)**: Het item moet `episodesCount` bevatten met het totaal aangekondigde aantal afleveringen.
- **Upcoming (status `2`)**: Het item moet `episodesCount` hebben (of `1` voor films). Indien nog onbekend, zet op `1`.
- **Na release**: Als betrouwbare bronnen bevestigen dat een bestaand item `Upcoming` (`2`) of `Airing` (`3`) volledig is uitgebracht, verander alleen de status naar `-1` (**Te bekijken**). Verander nooit status `0` (Bezig met kijken) of `1` (Bekeken), en raak `watchedEpisodes` niet aan. AniList is hoogstens een aanvullende bevestiging.
- **Toegestane wijzigingen**: uitsluitend nieuwe release-items toevoegen en de status van release-items aanpassen: `2` ↔ `3`, of `2`/`3` → `-1` wanneer volledig uitgebracht. Geen correcties aan bestaande metadata, ook niet als die vermoedelijk onjuist is; rapporteer twijfelgevallen.

---

## 2. Stappenplan

### Stap 1: Takenlijst opstellen (`task.md`)
Maak een overzichtelijke `task.md` artifact met alle te controleren anime uit `data/data.json`. Elk item start als `[ ]` en wordt na controle gemarkeerd als `[x]`.

### Stap 2: Per anime controleren
Voor elke anime in de lijst:
1. Lees het anime-object in `data/data.json`.
2. Controleer de franchise ook wanneer de parent status `1` is of alle bestaande items bekeken zijn; zoek juist ook dan naar nieuwe franchise-releases.
3. Controleer of een kandidaat echt bij de franchise hoort en of deze al bestaat. Raak bestaande metadata niet aan; rapporteer mogelijke inconsistenties.
4. Zoek gericht op officiële kanalen en betrouwbare anime-nieuwsbronnen naar aankondigingen en release-status. Gebruik AniList aanvullend voor kruiscontrole en metadata. Verifieer iedere franchise-relatie; voeg crossover- of verzamelseries zoals Isekai Quartet niet toe zonder officiële bevestiging.
5. Wijzig alleen `data/data.json` voor nieuwe bevestigde items of toegestane release-statuswijzigingen. Wijzig documentatie alleen als dat expliciet nodig is voor het nieuwe item; repareer geen bestaande gegevens.
6. Vink `[x]` af in `task.md`.

### Stap 3: Afronding en samenvatting
Geef na afloop een kort, vlot overzicht van:
- Welke nieuwe seizoenen of films zijn toegevoegd.
- Welke items een statusupdate kregen (bijv. naar Airing of Upcoming).
- Of alles up-to-date was als er niets nieuws te melden is.
