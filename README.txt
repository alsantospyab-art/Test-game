WEAPON MODELS
=============
Put weapon .glb files in this folder and list them in weapons.json.
The easiest way: open weapon-lab.html in your game, import the model, fit it into the hand,
click "Generate", then upload the .glb, the icon .png and the new weapons.json to this folder.

weapons.json looks like this:
{
  "fit": {},
  "weapons": {
    "sword_iron": { "file": "katana.glb", "scale": 1.2, "rot": [0, 0, 90], "pos": [0, -0.1, 0], "length": 1.0, "icon": "sword_iron.png" }
  }
}
- The name on the left is the weapon item id (the "id" column of the items table in Supabase).
- Any weapon that is not listed keeps its built-in (made in code) look.
- To sell a NEW kind of weapon, also run the SQL the Weapon Lab generates in Supabase.
