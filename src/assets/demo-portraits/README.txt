Demo portraits for the fictional sample members
================================================

Put image files (jpg, png, webp or avif) in:
  bride/  - female sample members
  groom/  - male sample members

Start each file name with the look it shows, so members get a face that
fits their background (matched from their mother tongue):
  south-asian-...    Bengali, Hindi, Urdu, Punjabi, Tamil, Nepali, Sinhala...
  european-...       English, French, German, Dutch, Italian...
  east-asian-...     Chinese, Japanese, Korean, Filipino, Malay, Thai...
  african-...        Swahili, Yoruba, Somali
  middle-eastern-... Arabic, Persian, Turkish
  latino-...         Spanish, Portuguese
Files without one of these prefixes are ignored. A member whose look has
no photo yet gets any photo of their gender (faces repeat).

Each member keeps the same photo every time; a photo the member uploads
always replaces it. Use everyday-look photos (sari, salwar kameez, kurta,
shirt), not bridal wear - bridal images belong in src/assets/wedding/ for
the home page. Portrait shape (about 4:5), face in the upper half, about
800 px wide. Use AI-generated or properly licensed images only, never
photos of real people taken from the web.

Restart `npm run dev` after adding files.


