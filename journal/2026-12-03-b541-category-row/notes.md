# B541 AltStore app page: Category row follows where the app is listed

Changed `web/app/screens/altstore.js` drawDetails: the Category row now shows `pkg.row.section`
("(No Section)" when the source gives none) instead of the App Store lookup's genre, so the row and its tap
target (the section list) agree.

Checked: `node --test web/app/screens/ web/app/core/altstore.test.js`: 1479 pass.

**Not verified**: the smoke open of a real AltStore app in a browser (no source with a genre-less app
was loaded); the one-line change is covered only by the existing tests.

Next: none.
