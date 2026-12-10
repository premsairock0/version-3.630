Player portraits
----------------
default.svg is an original generic vector illustration, deliberately not a real person.
For each verified, rights-cleared photo, add a local JPG, PNG or WebP here, then
update frontend/src/playerImages.json with the dataset ID and attribution:
{
  "8": {
    "path": "/players/8.jpg",
    "source": "https://source-page.example/",
    "author": "Photographer",
    "license": "License and link"
  }
}
Use the correct dataset ID (not a player name guess). Don't add unlicensed photos.
The included map contains credited local photographs and seven user-supplied
prototype portraits. See CREDITS.md for the source information and usage notes.
Missing files automatically fall back to default.svg. No remote requests are required.
