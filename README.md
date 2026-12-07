# My RPG Game

A free, browser-based 3D RPG. Players register an account, create up to 3 characters (Warrior, Archer or Mage), put on equipment, and run around a 3D world fighting training dummies with class skills.

There is nothing to download and no server to manage. The game runs in the browser, is hosted on **GitHub Pages**, and saves everything to a **Supabase** database.

**Play it:** https://alsantospyab-art.github.io/my-rpg-game/

---

## Table of contents

1. [What the game does](#1-what-the-game-does)
2. [How to play](#2-how-to-play)
3. [Technology and languages](#3-technology-and-languages)
4. [How everything connects](#4-how-everything-connects)
5. [Database in detail](#5-database-in-detail)
6. [Security model](#6-security-model)
7. [Project files](#7-project-files)
8. [Game systems in detail](#8-game-systems-in-detail)
9. [Set it up from scratch](#9-set-it-up-from-scratch)
10. [Troubleshooting](#10-troubleshooting)
11. [Known limitations](#11-known-limitations)
12. [Roadmap](#12-roadmap)

---

## 1. What the game does

| Step | What the player sees | What happens behind it |
|---|---|---|
| 1. Register | Form with username, first name, last name, mobile, email, password and a Terms checkbox | Supabase Auth creates the user and a database trigger creates the profile |
| 2. Confirm email | Email with a confirmation link | Sent by Supabase through Brevo SMTP |
| 3. Log in | Username **or** email plus password | Username is converted to an email by a database function |
| 4. Landing page | 3 character slots, "None" when empty, Create character button | Reads the `characters` table |
| 5. Create character | Class list, 3D preview, gender, hair, face, skin and hair color, 2000 attribute points, name | Inserts one row in `characters`, a trigger fills the bag with items |
| 6. Select character | Screen zooms onto the hero, who strikes a ready-to-fight pose, with a Start button | Loads the hero plus equipped gear |
| 7. Start | Loading screen, then a warp flash | Opens `game.html` with the character id |
| 8. Play | 3D world, walking, running, inventory, skills | Reads items, equips through database functions |

---

## 2. How to play

### Create an account
1. Open `register.html` (or click "Create an account" on the login page).
2. Fill in every field, accept the Terms, and press **Create account**.
3. Open the confirmation email, click the link, and you are logged in.

### Create a character
- Pick a class: **Warrior** (sword), **Archer** (bow), **Mage** (staff).
- Choose gender, 1 of 4 hair styles, 1 of 3 faces, 5 skin colors and 6 hair colors.
- All 5 attributes start at **0**. You have **2000 points** to spend. All of them must be spent before you can save.
- Type a name (2 to 16 letters, numbers, spaces or underscores). Names are unique across all players.
- You can have at most **3 characters** per account. Delete one on the landing page to free a slot.

### Attributes

| Attribute | What it does in the game |
|---|---|
| **Vitality** | Shown in your stats. Will control health when player health is added. |
| **Might** | Raises the damage of every skill. |
| **Agility** | Raises movement speed (up to +50%) and shortens skill cooldowns (up to 30%). |
| **Defense** | Shown in your stats. Will reduce damage taken when enemies are added. |
| **Luck** | Raises critical hit chance (up to 50%). Critical hits deal 50% more damage. |

### Controls

| Action | Keyboard and mouse | Phone or tablet |
|---|---|---|
| Move | `W` `A` `S` `D` or arrow keys | On-screen joystick (bottom left) |
| Run | Hold `Shift` | Push the joystick to its edge, or tap **Run** |
| Look around | Drag with the mouse | Drag anywhere on the screen |
| Zoom camera | Mouse wheel | not available yet |
| Skill 1 and 2 | `1` and `2`, or click the slots | Tap the skill buttons above Run |
| Inventory | `I` or the **Inventory** button | Tap the **Inventory** button |
| Back to characters | **Characters** button (top right) | same |

### Skills

| Class | Skill 1 | Skill 2 |
|---|---|---|
| **Warrior** | **Slash**: wide sword arc in front. Cooldown 1.2s | **Shield Bash**: hits in front and stuns for 1.5s. Cooldown 5s |
| **Archer** | **Power Shot**: one fast, strong arrow. Cooldown 2.5s | **Multi-Shot**: 3 arrows in a spread. Cooldown 5s |
| **Mage** | **Fireball**: explodes on impact. Cooldown 2s | **Frost Nova**: ring around you that damages and freezes for 2s. Cooldown 7s |

Skills auto-aim at the nearest training dummy roughly in front of your camera. Otherwise they fire straight ahead of the camera.

### Equipment
Open the inventory with `I`. Every character owns **18 items**: 3 armor sets of 5 pieces (Starter, Iron, Golden) plus 3 weapons for their class. Tap an item in the **Bag** to equip it (it replaces the item in that slot) and tap an equipped item to remove it. The hero changes instantly, and bonuses show in green next to your attributes.

---

## 3. Technology and languages

| Layer | Technology | Role |
|---|---|---|
| Pages | **HTML5** | Structure of all 5 screens |
| Styling | **CSS3** | Dark purple and gold theme, responsive layout, loading and warp animations |
| Logic | **JavaScript (ES6+)**, no framework, no build step | All game and page logic |
| 3D | **Three.js r128**, loaded from cdnjs | WebGL rendering, the hero model, the world, effects |
| Backend | **Supabase** (hosted PostgreSQL + Auth + auto-generated REST API) | Accounts and all saved data |
| Database language | **SQL** and **PL/pgSQL** | Tables, security rules, triggers, functions |
| Client library | **supabase-js 2.45.4**, loaded from jsDelivr | Lets the browser talk to Supabase |
| Hosting | **GitHub Pages** | Serves the static files for free |
| Source control | **GitHub** | Repository, version history, automatic deploy |
| Email | **Brevo** (SMTP) | Sends the confirmation emails |
| Fonts | **Google Fonts**: Cinzel and Inter | Headings and body text |

Everything the player sees is generated in code (shapes, terrain, effects). The game has **no image, model or audio files** yet, so it loads fast.

Requirements for players: a modern browser with WebGL (Chrome, Edge, Firefox or Safari) and an internet connection.

---

## 4. How everything connects

### 4.1 Architecture

```mermaid
flowchart LR
  P["Player's browser"] -->|"1. loads HTML, CSS, JS"| GH["GitHub Pages (static hosting)"]
  GH -->|"files from the GitHub repo"| P
  P -->|"2. supabase-js: Auth, tables, RPC (HTTPS)"| SB["Supabase"]
  SB --> AU["Auth (users, sessions)"]
  SB --> DB["PostgreSQL + Row Level Security"]
  AU -->|"SMTP"| BR["Brevo"]
  BR -->|"confirmation email"| P
  P -->|"3D: loads Three.js"| CDN["cdnjs / jsDelivr"]
```

There is **no custom server**. The browser is the only application code that runs. It fetches static files from GitHub Pages, then talks directly to Supabase over HTTPS. The database protects itself with Row Level Security, so the browser is allowed to talk to it directly.

### 4.2 The connection settings (`js/config.js`)
```js
const SUPABASE_URL = "https://<your-project>.supabase.co";
const SUPABASE_ANON_KEY = "<your anon public key>";
```
- `js/auth.js` creates one shared client: `const db = supabase.createClient(...)`. Every page uses `db`.
- The **anon key is public by design** and it is safe in the repo, because every table is protected by Row Level Security.
- The **`service_role` key must never be put in this repo**. It bypasses all security.

### 4.3 Registration flow

```mermaid
sequenceDiagram
  participant B as Browser (register.html)
  participant A as Supabase Auth
  participant T as Trigger handle_new_user
  participant M as Brevo SMTP
  B->>B: Validate fields and Terms checkbox
  B->>A: signUp(email, password, metadata, emailRedirectTo)
  A->>T: new row in auth.users
  T->>T: Insert row in profiles
  A->>M: Send confirmation email
  M-->>B: Email arrives in the inbox
  B->>A: Player clicks the link
  A-->>B: Redirect to index.html with a session
  B->>B: Session found, go to landing.html
```

The extra sign-up fields (username, first name, last name, mobile, accepted terms) travel as `raw_user_meta_data`. The trigger copies them into the `profiles` table.

### 4.4 Login flow (username or email)
1. If the input has no `@`, the browser calls the database function `get_email_by_username(username)`. It returns only the email.
2. The browser calls `signInWithPassword(email, password)`.
3. Supabase returns a session, which `supabase-js` stores in the browser. Every later request is sent with that session so the database knows who is asking.
4. Every protected page runs `requireSession()` first and returns to the login page if there is no session.

### 4.5 Character selection to world

```mermaid
flowchart TD
  L["landing.html: query characters"] --> S["Click a slot: query equipped items, build 3D hero"]
  S --> Z["Camera zoom + ready-to-fight pose"]
  Z --> ST["Start button"]
  ST --> H{"game.html exists?"}
  H -->|yes| LD["Loading screen + warp flash"]
  LD --> G["game.html?char=ID"]
  G --> Q["Query character + character_items"]
  Q --> W["Build world and hero, start the game loop"]
```

### 4.5 Equipping an item
1. The browser calls `db.rpc("equip_item", { p_ci: <character_items id> })`.
2. The database function checks that the item belongs to the logged-in player and matches the character's class, un-equips the old item in that slot, and equips the new one in one step.
3. The browser updates the bag list and rebuilds the 3D hero with the new gear.

Players cannot insert, edit or delete rows in `character_items` directly. They can only go through the functions.

### 4.6 What is stored where

| Data | Stored in |
|---|---|
| Passwords (hashed) and sessions | Supabase Auth (`auth.users`) |
| Profile, characters, items | PostgreSQL tables in `public` |
| Login session token | The browser (managed by supabase-js) |
| The selected character id | The URL (`?char=`) and `sessionStorage` |
| Cooldowns, enemy health, projectiles | Browser memory only (lost when you leave the page) |

---

## 5. Database in detail

Platform: **Supabase PostgreSQL**. Schema: `public`. All tables have Row Level Security enabled.

### 5.1 `profiles`
Extra account information. One row per user, created automatically by a trigger.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, primary key | Same as `auth.users.id`. Deleted with the user. |
| `username` | text | 3 to 20 letters, numbers or underscores. Unique, ignoring case. |
| `first_name` | text | Required |
| `last_name` | text | Required |
| `mobile` | text | Required |
| `email` | text | Copied from the account |
| `accepted_terms` | boolean | Terms checkbox |
| `created_at` | timestamptz | Default `now()` |

### 5.2 `characters`
Up to 3 per account.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid, primary key | Generated |
| `user_id` | uuid | Owner. Deleted with the user. |
| `slot` | smallint | 1 to 3. Unique per user. |
| `name` | text | 2 to 16 characters. Unique across all players, ignoring case. |
| `class` | text | `warrior`, `archer` or `mage` |
| `gender` | text | `male` or `female` |
| `hair_style` | smallint | 0 to 3 |
| `face` | smallint | 0 to 2 |
| `skin_color`, `hair_color` | text | Hex color such as `#f1c27d` |
| `vitality`, `might`, `agility`, `defense`, `luck` | int | Each at least 0 |
| `level` | int | Default 1 |
| `created_at` | timestamptz | Default `now()` |

Checks: the five attributes together can never exceed **2000**. `unique(user_id, slot)` stops a 4th character.

### 5.3 `items`
The read-only catalog of everything that can be owned. **24 items.**

| Column | Notes |
|---|---|
| `id` | Text key such as `helmet_iron` or `bow_gold` |
| `name` | Display name |
| `slot` | `helmet`, `armor`, `gloves`, `pants`, `boots` or `weapon` |
| `class_req` | `warrior`, `archer`, `mage`, or empty when anyone can use it (armor) |
| `tier` | 1 Starter, 2 Iron, 3 Golden. Also changes the look and weapon size. |
| `color` | Hex color used to draw the item |
| `vitality`, `might`, `agility`, `defense`, `luck` | Stat bonuses |

Armor bonuses, per tier multiplier (x1, x2, x3):

| Slot | Bonuses at tier 1 |
|---|---|
| Helmet | +15 Vitality, +4 Defense |
| Armor | +30 Vitality, +8 Defense |
| Gloves | +4 Might, +2 Defense |
| Leggings | +2 Luck, +5 Defense |
| Boots | +4 Agility, +3 Defense |

Weapons:

| Class | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| Warrior | Rusty Sword (+10 Might) | Iron Blade (+22 Might) | Golden Greatsword (+40 Might, +2 Luck) |
| Archer | Hunting Bow (+8 Might, +3 Agility) | Ranger Bow (+18 Might, +6 Agility) | Golden Longbow (+32 Might, +10 Agility, +2 Luck) |
| Mage | Apprentice Staff (+9 Might, +2 Luck) | Arcane Staff (+20 Might, +4 Luck) | Sun Staff (+36 Might, +8 Luck) |

### 5.4 `character_items`
What each character owns.

| Column | Notes |
|---|---|
| `id` | uuid, primary key |
| `character_id` | The owner character. Deleted with the character. |
| `item_id` | Points to `items.id` |
| `slot` | Copy of the item's slot, so the database can enforce one item per slot |
| `equipped` | true or false |
| `acquired_at` | Timestamp |

Rules: `unique(character_id, item_id)` stops duplicate items, and a unique index on `(character_id, slot)` where `equipped` is true makes sure only one item is worn per slot.

### 5.5 Functions and triggers

| Name | Type | Purpose |
|---|---|---|
| `handle_new_user` | Trigger on `auth.users` insert | Creates the `profiles` row from the sign-up data |
| `get_email_by_username(text)` | Function (callable by anyone) | Returns the email for a username so login can use usernames |
| `handle_new_character` | Trigger on `characters` insert | Calls `grant_starter_items` for the new character |
| `grant_starter_items(uuid)` | Internal function | Gives the character all 3 armor sets and their 3 class weapons (18 items) |
| `equip_item(uuid)` | Function (logged-in players) | Checks ownership and class, un-equips the old item, equips the new one |
| `unequip_item(uuid)` | Function (logged-in players) | Un-equips an item the player owns |

The functions marked internal cannot be called from the browser.

### 5.6 Entity relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "has one"
  AUTH_USERS ||--o{ CHARACTERS : "owns up to 3"
  CHARACTERS ||--o{ CHARACTER_ITEMS : "owns"
  ITEMS ||--o{ CHARACTER_ITEMS : "is an instance of"
```

---

## 6. Security model

- **Passwords** are handled entirely by Supabase Auth (hashed), never by this code.
- **Row Level Security** is on for every table:

| Table | What a logged-in player can do |
|---|---|
| `profiles` | Read and update only their own row |
| `characters` | Read, create, update and delete only their own characters |
| `items` | Read the catalog (nobody can change it) |
| `character_items` | Read only their own. All changes go through `equip_item` and `unequip_item` |

- **Limits are enforced in the database**, not just in the page: 3 character slots, 2000 attribute points, unique names, valid class and gender, one worn item per slot, class-restricted weapons.
- **The anon key is safe to publish.** The `service_role` key must stay private and must never be committed.
- All names are written to the page with `textContent`, not as HTML, so a character name cannot inject code.
- Mobile numbers and emails are only visible to their own account.

---

## 7. Project files

```
my-rpg-game/
├── index.html        Login (username or email) and session redirect
├── register.html     Registration form with Terms checkbox
├── landing.html      3 character slots, delete, select stage with zoom and Start
├── create.html       Character creator with 3D preview and point allocator
├── game.html         3D world, movement, inventory, skills, training dummies
├── README.md         This file
├── css/
│   └── style.css     Shared theme for login, register and landing
└── js/
    ├── config.js     Supabase URL and anon key
    ├── auth.js       Supabase client (db), register, login, requireSession, logout
    └── hero.js       Hero model, gear, idle/walk/fight/attack animation
```

### What each file exposes

| File | Main contents |
|---|---|
| `auth.js` | `db`, `handleRegister`, `handleLogin`, `requireSession()`, `logout()`, `showMsg()` |
| `hero.js` | `buildHero(options)`, `animateHero(hero, "idle" or "fight", t, dt)`, `animateMove(hero, speed, t, dt)`, `animateCast(hero, kind, progress)`, `gearFromRows(rows)`, `disposeHero(hero)` |

`create.html`, `landing.html` and `game.html` all build the hero through the same `buildHero`, so a character looks identical everywhere.

---

## 8. Game systems in detail

### The hero model
`buildHero` assembles the character from basic 3D shapes (cylinders, spheres, boxes, cones). Arms and legs are pivot groups so they can swing. Gender changes the torso and hip proportions, hair has 4 styles, face has 3 looks, and skin and hair use the saved colors. Each class holds its own weapon: sword, bow with a quiver, or a glowing staff. Equipped gear adds extra pieces on top: helmets, chest armor with shoulder pads, gloves, leggings, boots, and a recolored, larger weapon at higher tiers.

### The world (`game.html`)
- **Terrain:** a 200 x 200 mesh shaped by a sine/cosine height function, flat near the spawn point, colored by height (sand, grass, rock).
- **Water:** a transparent plane at height -1.4. Low ground fills with water and cannot be walked on.
- **Trees and rocks:** 140 trees and 35 rocks, placed with a seeded random generator so the world is the same every time, drawn with instancing for speed. Each has a circle collider, and you slide along them.
- **Boundary:** movement is limited to a radius of 85 around the center.
- **Rendering:** hemisphere light plus a sun with shadows that follows the player, distance fog, pixel ratio capped at 2.
- **Camera:** third person, orbiting the player, kept above the ground.

### Movement
- Walk speed 3.5 and run speed 7, multiplied by `1 + agility / 4000`.
- The hero turns smoothly toward its movement direction and plays a walk or run cycle that scales with speed.

### Combat formulas
- **Damage** = `(25 + Might x 0.15) x skill multiplier x random 0.9 to 1.1`, where Might includes gear bonuses.
- **Critical chance** = `min(50%, 5% + Luck / 2000 x 45%)`, and a crit deals **x1.5** damage.
- **Cooldown** = base cooldown x `(1 - min(30%, Agility / 2000 x 30%))`.

| Skill | Multiplier | Range or speed | Extra effect |
|---|---|---|---|
| Slash | x1.0 | 2.9 units, wide cone | none |
| Shield Bash | x0.8 | 2.6 units, cone | Stun 1.5s |
| Power Shot | x1.8 | Arrow, speed 42, range 32 | none |
| Multi-Shot | x0.75 each | 3 arrows, speed 36, range 28 | spread |
| Fireball | x1.6 | Orb, speed 22, range 30 | Explodes, radius 2.6, damage drops with distance |
| Frost Nova | x0.9 | Ring, radius 5.6 | Freeze 2s |

The 5 training dummies have 600 health each and respawn 5 seconds after being destroyed.

### Interface
Floating damage numbers (gold with "!" for crits), health bars above damaged dummies, cooldown overlay and timer on each skill slot, and a full inventory panel with attribute totals, 6 equipment slots, and a filterable bag.

---

## 9. Set it up from scratch

You need free accounts on **GitHub**, **Supabase** and **Brevo**.

### Step 1: GitHub
1. Create a **public** repository (for example `my-rpg-game`).
2. Upload the files from section 7, keeping the `css/` and `js/` folders.
3. Go to **Settings, Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. Your game is live at `https://<your-username>.github.io/<repo-name>/` after about a minute.

### Step 2: Supabase project
1. Create a project and choose the region closest to your players (Singapore for the Philippines).
2. In **Authentication, URL Configuration**, set **Site URL** to your GitHub Pages address, and add `https://<your-username>.github.io/<repo-name>/**` to **Redirect URLs**.
3. In **Project Settings, API**, copy the **Project URL** and the **anon public key**.

### Step 3: Database
Open **SQL Editor, New query** and run, in order:
1. The **core schema**: `profiles`, `characters`, row-level security, `handle_new_user`, `get_email_by_username`.
2. The **items schema**: `items`, `character_items`, `equip_item`, `unequip_item`, `grant_starter_items`, the new-character trigger, and the line that gives items to existing characters.

Save copies of these scripts in a `sql/` folder in the repo so the database can always be rebuilt. Check **Table Editor**: you should see `profiles`, `characters`, `items` (24 rows) and `character_items`.

### Step 4: Connect the code
Open `js/config.js` and paste your **Project URL** and **anon public key**. Commit the file.

### Step 5: Email (needed for confirmation emails)
Supabase's built-in email is heavily limited. Use your own SMTP:
1. In **Brevo**, verify a sender email and create an **SMTP key** (SMTP & API page). Note the SMTP login, which looks like `xxxx@smtp-brevo.com`.
2. In Supabase, go to **Authentication, Emails, SMTP Settings**, turn on custom SMTP, and enter: host `smtp-relay.brevo.com`, port `587`, username = the Brevo SMTP login, password = the SMTP key, sender email = your verified sender.
3. Go to **Authentication, Sign In / Providers, Email** and turn **Confirm email** on.

While developing you can turn **Confirm email** off so registration logs in instantly.

### Updating the game
Edit any file on GitHub (pencil icon) and commit. GitHub Pages redeploys in about a minute. Use `Ctrl + Shift + R` to bypass the browser cache.

---

## 10. Troubleshooting

| Problem | Cause and fix |
|---|---|
| "Invalid API key" | `config.js` anon key is wrong or has spaces. Copy it again. |
| "Check your email" but nothing arrives | Check the spam folder. Check **Brevo, Transactional, Logs** and **Supabase, Logs, Auth Logs**. A **hard bounce** means the email address was mistyped. |
| "Error sending confirmation email" | SMTP username, key or sender is wrong. The username must be the Brevo SMTP login, not your own email or name. |
| Registering says the username or email is taken | An earlier unconfirmed attempt exists. Delete it under **Authentication, Users**. |
| Wrong password message when logging in by username | The username does not exist or the password is wrong. |
| Character name already taken | Names are unique across all players. |
| Inventory says "not available" | The items SQL has not run, or failed. Re-run it. |
| Bag is empty | The character was created before the item trigger existed. Run `select public.grant_starter_items(id) from public.characters;` |
| Start says the map is not built | `game.html` is missing from the repo. |
| Black 3D area | The browser blocks WebGL. Try Chrome or Edge and check the console (F12). |
| Old page keeps showing after an update | Hard refresh with `Ctrl + Shift + R`. |
| The site stops working after a quiet week | Supabase free projects pause after about a week of no activity. Open the dashboard and click **Restore**. |

---

## 11. Known limitations

- **Solo only.** Combat, damage and enemy health run in the browser, so they could be tampered with. A multiplayer, ranking or trading version needs server-side checks.
- Players can edit their own `characters` row (needed for creating and deleting), so level and attributes are not tamper-proof. A competitive version should move level-ups and stat changes into database functions.
- The hero, world and effects are simple generated shapes. There are no sounds or music.
- Defense and Vitality are shown and boosted by gear but do not affect combat until enemies attack the player.
- The Terms checkbox is required, but there is no Terms and Conditions page yet.
- The registration form does not have a "confirm email" field, so mistyped emails are only caught when the confirmation bounces.
- The mobile camera has no pinch-to-zoom.
- Free tiers have limits: Brevo allows about 300 emails per day, Supabase pauses after inactivity, and GitHub Pages has bandwidth limits. Check each provider's current plan.

---

## 12. Roadmap

1. **Real 3D models**: swap the generated hero for GLB characters (Mixamo, Quaternius or Kenney) with real walk, run and fight animations.
2. **Enemies and player stats**: monsters that fight back, player health and mana, damage reduction from Defense, experience and leveling.
3. **Loot and economy**: only the Starter set at creation, with higher sets earned from enemies or a shop.
4. **More skills**: a full skill bar, skill points and class-specific upgrades.
5. **Multiplayer**: see other players, using Supabase Realtime.
6. **Account polish**: Terms and Conditions page, confirm-email field, forgot-password page, and a custom email domain.
7. **Sound and music**, and more maps.

---

## Credits

Built step by step with Claude (by Anthropic) as an AI pair programmer.

Libraries: [Three.js](https://threejs.org/) (MIT), [Supabase](https://supabase.com/) and supabase-js (Apache 2.0 / MIT), fonts from Google Fonts (Open Font License).

No license has been chosen for this project yet. Add a `LICENSE` file if you want others to use or modify it.
