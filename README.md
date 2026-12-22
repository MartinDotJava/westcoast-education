# Westcoast Education

Kurskatalog för lärarledda IT-kurser i klassrum och på distans.
Projektet använder HTML, CSS och vanlig JavaScript. Kurser, elever och bokningar ligger i arrayer.

## Kör lokalt

Öppna mappen i VS Code och starta `index.html` med Live Server.
Det går också att köra `python -m http.server 8000 --bind 127.0.0.1` i mappen
och öppna [kurskatalogen](http://127.0.0.1:8000/).

## Prova appen

1. Öppna en kurs, välj kursform och klicka på **Logga in för att boka**.
2. Skapa ett elevkonto, boka kursen och kontrollera **Mina bokningar**.
3. Logga ut och logga in med det separata demokontot för administratörer
   (`admin@example.com`). Under **Deltagare** kan du se bokningen.
   Med **Lägg till kurs** kan du skapa en ny kurs.

Använd bara påhittade uppgifter. Konton, bokningar och nya kurser sparas i
`localStorage` i samma webbläsare på samma adress och port. Inloggningen gäller
för fliken. Behörigheter kontrolleras i webbläsaren och det finns ingen server
för konton eller bokningar. Katalogen döljer kurser när startdatumet har passerat.
