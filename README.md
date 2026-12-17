# My RPG Game

A free, browser-based 3D RPG. Players register, create up to 3 characters (Warrior, Archer or Mage), dress them in gear they buy from a merchant, upgrade that gear with cores, and explore 3D maps fighting training dummies with class skills.

There is nothing to download and no server to manage. The game runs in the browser, is hosted on **GitHub Pages**, and saves everything to a **Supabase** database.

**Play it:** https://alsantospyab-art.github.io/Test-game/landing.html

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
13. [Credits and licenses](#13-credits-and-licenses)

---

## 1. What the game does

| Step | What the player sees | What happens behind it |
|---|---|---|
| 1. Register | Form with username, name, mobile, email (typed twice), password with strength meter, Terms checkbox | Supabase Auth creates the user and a trigger creates the profile |
| 2. Confirm email | Email with a confirmation link | Sent by Supabase through Brevo SMTP |
| 3. Log in | Username **or** email plus password, optional "Keep me logged in" | Username is converted to an email by a database function. Logins are recorded in an activity log |
| 4. Forgot password | Enter username or email, then a 6-digit code (or link) from the email | Supabase recovery email, verified with a one-time code |
| 5. Landing page | 3 character slots, "None" when empty, Account button, last login time | Reads `characters` and `login_log` |
| 6. Create character | Class, gender, hair, skin and hair color, 2000 attribute points, name, 3D preview with the class weapon | Inserts one row in `characters`. A trigger gives the starter weapon, 500 coins and 30 cores |
| 7. Select character | Screen zooms onto the real 3D character wearing its gear, ready stance and a show-off attack | Loads equipped items, upgrade levels and weapon |
| 8. Start | Loading screen, then a warp flash | Opens `game.html` with the character id |
| 9. Play | 3D maps, click-to-move, skills, inventory, shop, coins, portals, minimap | Reads and updates items, coins and cores through secure database functions |

---

## 2. How to play

### Account and security
- **Register** with username, first and last name, mobile, email (typed twice), a password of at least 8 characters with letters and numbers, and accept the Terms.
- **Log in** with your username or your email. Tick **Keep me logged in** to stay logged in on that device. If it is off, the session ends when you close the browser.
- **After 5 wrong passwords** the login locks for 30 seconds, then longer each time (up to 5 minutes).
- **Not confirmed yet?** A **Resend the confirmation email** button appears.
- **Forgot your password?** Use **Forgot your password?** on the login page. Enter your username or email, open the email, and type the code it contains on the reset page, or open the link in the email.
- **Inactive for 30 minutes?** You are logged out automatically, with a warning during the last 60 seconds.
- **Account page** (the **Account** button, or **Account and security** in the game's settings menu): your profile, change password, log out of other or all devices, and your last 15 logins, logouts and password changes.

### Create a character
- Pick a class: **Warrior** (sword), **Archer** (bow), **Mage** (staff).
- Choose gender, one of 4 hair styles, 5 skin colors and 6 hair colors.
- All 5 attributes start at **0**. Spend all **2000 points** before saving.
- Names are 2 to 16 letters, numbers, spaces or underscores, and unique across all players.
- Up to **3 characters** per account. Delete one on the landing page to free a slot.
- With no gear on, characters wear the default painted underwear.

### Attributes

| Attribute | What it does |
|---|---|
| **Vitality** | Raises max health |
| **Might** | Raises skill damage and max mana |
| **Agility** | Raises movement speed (up to +50%) and shortens skill cooldowns (up to 30%) |
| **Defense** | Shown and boosted by gear. Will reduce damage once enemies attack the player |
| **Luck** | Raises critical hit chance |

### Controls

| Action | Keyboard and mouse | Phone or tablet |
|---|---|---|
| Move | `W` `A` `S` `D` or arrow keys | On-screen joystick |
| **Walk to a spot** | **Click** on the ground | Tap the ground |
| **Run to a spot** | **Double-click** the ground | Double-tap |
| Run (keys) | Hold `Shift` | Push the joystick to its edge, or tap **Run** |
| Look around | Drag with the mouse | Drag the screen |
| Zoom | Mouse wheel | not available yet |
| Skills | `1` and `2`, or click the slots | Tap the skill buttons |
| Inventory | `I` or the bag icon | Tap the bag icon |
| Talk to the merchant or use the portal | `E` or click her or the portal | Tap them |
| Close windows | `Esc` | Close buttons |

### Skills

| Class | Skill 1 | Skill 2 |
|---|---|---|
| **Warrior** | **Slash**: sword arc. 1.2s cooldown, 8 mana | **Shield Bash**: hits and stuns 1.5s. 5s, 20 mana |
| **Archer** | **Power Shot**: one strong arrow. 2.5s, 12 mana | **Multi-Shot**: 3 arrows. 5s, 25 mana |
| **Mage** | **Fireball**: explodes on impact. 2s, 15 mana | **Frost Nova**: damages and freezes around you for 2s. 7s, 35 mana |

Skills auto-aim at the nearest training dummy roughly in front of your camera.

### Inventory, equipment and upgrades
- **Hover** over an item to see its details. **Right-click** an item for a menu: **Equip** or **Remove**, and **Upgrade**. **Double-click** equips and removes quickly. On a phone, tap an item.
- Every item has its own **icon** drawn for its slot and tier.
- **Upgrade with cores** from +0 up to **+7**. Each level adds 15% to that item's stats. The next level costs that many cores (+1 costs 1, +7 costs 7, 28 in total).
- **Upgrade shine:** upgraded items glow, pulsing from +5. At **+7 (maximum)** the item gets a rising gold **sparkle aura**.
- **Set bonuses:** wear 2 pieces of the same set (Starter, Iron or Golden) to unlock one **random bonus**. Wear the full set of 5 for a second, stronger bonus (the rare **Amplify** can only roll here). A full set also adds a different aura: two spinning rings and an energy column (green for Starter, blue for Iron, purple for Golden).

### Shop, coins and portals
- **Coins** show under your health and mana bars. Each training dummy you destroy gives **10 coins**.
- The **merchant** stands near the portal on every map. Press `E` or click her to shop: **Armor**, **Weapons** (for your class) and **Cores** (20 coins each).
- The **portal** (the glowing gate where you start) travels between maps: press `E` or click it.
- The **minimap** (top right) shows you, the dummies, the merchant and the portal.

---

## 3. Technology and languages

| Layer | Technology | Role |
|---|---|---|
| Pages | **HTML5** | All screens |
| Styling | **CSS3** | Dark purple and gold theme, responsive layout, animations |
| Logic | **JavaScript (ES6+)**, no framework, no build step | All page and game logic |
| 3D | **Three.js r128** (cdnjs) with **GLTFLoader** (jsDelivr) | Rendering, animation, the world, effects |
| 3D models | **glTF binary (.glb)** files | Characters, hair, outfits and animations (Quaternius, CC0), optimised for the web |
| Weapons, item icons, auras | Generated in code | Procedural 3D weapons, SVG icons, particle effects |
| Backend | **Supabase** (PostgreSQL, Auth, auto-generated API) | Accounts and all saved data |
| Database language | **SQL** and **PL/pgSQL** | Tables, security rules, triggers, functions |
| Client library | **supabase-js 2.45.4** (jsDelivr) | Browser to Supabase |
| Hosting | **GitHub Pages** | Serves the static files for free |
| Source control | **GitHub** | Repository and automatic deploy |
| Email | **Brevo** SMTP | Confirmation and password-reset emails |
| Fonts | **Google Fonts**: Cinzel and Inter | Headings and body text |

Requirements for players: a modern browser with WebGL (Chrome, Edge, Firefox or Safari) and an internet connection. A character loads about 5 to 6 MB of model files the first time, then the browser caches them.

---

## 4. How everything connects

### 4.1 Architecture

```mermaid
flowchart LR
  P["Player's browser"] -->|"1. loads HTML, CSS, JS and 3D models"| GH["GitHub Pages (static hosting)"]
  GH --> P
  P -->|"2. supabase-js: Auth, tables, RPC over HTTPS"| SB["Supabase"]
  SB --> AU["Auth (users, sessions)"]
  SB --> DB["PostgreSQL with Row Level Security"]
  AU -->|"SMTP"| BR["Brevo"]
  BR -->|"confirmation and reset emails"| P
  P -->|"3. loads Three.js"| CDN["cdnjs and jsDelivr"]
```

There is **no custom server**. The browser fetches static files from GitHub Pages, then talks directly to Supabase over HTTPS. The database protects itself with Row Level Security and with functions that check who is asking.

### 4.2 Connection settings (`js/config.js`)
```js
const SUPABASE_URL = "https://<your-project>.supabase.co";
const SUPABASE_ANON_KEY = "<your anon public key>";
```
- `js/auth.js` creates the shared client `db`. Every page uses it.
- The **anon key is public by design** and safe in the repo, because every table is protected by Row Level Security.
- The **`service_role` key must never be put in this repo.**

### 4.3 Registration and login

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Supabase Auth
  participant T as Trigger handle_new_user
  participant M as Brevo SMTP
  B->>B: Validate fields, passwords and Terms
  B->>A: rpc username_available
  B->>A: signUp(email, password, profile data)
  A->>T: new row in auth.users
  T->>T: Insert row in profiles
  A->>M: Send confirmation email
  M-->>B: Email arrives
  B->>A: Player opens the link
  A-->>B: Redirect to index.html with a session
  B->>B: Session found, go to landing.html
```

**Login** (username or email):
1. If the input has no `@`, the browser calls `get_email_by_username` to get the email.
2. `signInWithPassword(email, password)` returns a session. supabase-js keeps it and renews it automatically.
3. The browser calls `log_event("login")`, which writes a row to `login_log` (time, IP, browser).
4. Every protected page runs `requireSession()`, which sends you back to the login page without a session and starts the 30-minute idle timer.
5. **Keep me logged in** chooses where the session is stored: the browser's permanent storage (on) or session storage that ends when the browser closes (off).
6. Logging out in one tab logs out the others.

### 4.4 Forgot password

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Supabase Auth
  participant M as Brevo SMTP
  B->>A: resetPasswordForEmail(email)
  A->>M: Recovery email with a code and a link
  M-->>B: Email arrives
  B->>A: verifyOtp(email, code, "recovery") OR open the link
  A-->>B: Temporary recovery session
  B->>A: updateUser(new password)
  B->>A: signOut(global) ends every session
  B->>B: Back to login with a notice
```

Typing the **code** is the reliable path. Brevo wraps every link in its email in a tracking redirect (and turning that off is not offered on the free plan), which can break one-time links. A code cannot be broken that way.

### 4.5 Playing, buying and equipping

```mermaid
flowchart TD
  L["landing.html: query characters"] --> S["Click a slot: build the 3D character with its gear"]
  S --> ST["Start button"]
  ST --> LD["Loading screen and warp flash"]
  LD --> G["game.html?char=ID"]
  G --> Q["Load character, items, cores, coins, set bonuses"]
  Q --> W["Build the map, character and merchant, start the game loop"]
  W --> SH["E near the merchant: shop"]
  SH --> BUY["rpc buy_item or buy_cores"]
  BUY --> INV["Inventory refreshes"]
  INV --> EQ["Right-click: rpc equip_item or upgrade_item"]
  EQ --> LOOK["3D character updates: outfit, weapon, glow, auras"]
```

Players never write to the item, coin or core tables directly. They call these functions, which check ownership and enough coins or cores:
- `equip_item` and `unequip_item`
- `upgrade_item`
- `buy_item` and `buy_cores`
- `claim_kill_reward`

### 4.6 What is stored where

| Data | Stored in |
|---|---|
| Passwords (hashed) and sessions | Supabase Auth |
| Profile, characters, items, upgrade levels, coins, cores, set bonuses, login log | PostgreSQL tables in `public` |
| Login session token | The browser (permanent or session storage, depending on "Keep me logged in") |
| Lockout counter, cooldowns, graphics options | The browser (`localStorage`) |
| Selected character id | The URL (`?char=`) and `sessionStorage` |
| Cooldowns, enemy health, projectiles, current map | Browser memory only |

---

## 5. Database in detail

Platform: **Supabase PostgreSQL**, schema `public`. Every table has Row Level Security on.

### 5.1 Tables

**`profiles`**: one row per user, created by a trigger. Columns: `id` (same as the auth user), `username` (3 to 20 letters, numbers or underscores, unique ignoring case), `first_name`, `last_name`, `mobile`, `email`, `accepted_terms`, `created_at`.

**`characters`**: up to 3 per account.

| Column | Notes |
|---|---|
| `id`, `user_id`, `slot` | Slot is 1 to 3 and unique per user |
| `name` | 2 to 16 characters, unique across all players |
| `class` | `warrior`, `archer` or `mage` |
| `gender` | `male` or `female` |
| `hair_style` | 0 to 3. The style name depends on gender (see section 8) |
| `face` | Always 0 (the free model pack has one face per body) |
| `skin_color`, `hair_color` | Hex colors |
| `vitality`, `might`, `agility`, `defense`, `luck` | Each at least 0, and together at most **2000** |
| `level`, `created_at` | |

**`items`**: the read-only catalog, **24 items** (15 armor pieces and 9 weapons).

| Column | Notes |
|---|---|
| `id` | For example `helmet_iron`, `sword_gold` |
| `name`, `slot`, `class_req`, `tier`, `color` | Slots: helmet, armor, gloves, pants, boots, weapon. Tier 1 Starter, 2 Iron, 3 Golden |
| `vitality`, `might`, `agility`, `defense`, `luck` | Stat bonuses |
| `price` | Shop price in coins |

**`character_items`**: what each character owns. Columns: `id`, `character_id`, `item_id`, `slot`, `equipped`, `upgrade_level` (0 to 7), `acquired_at`. One item per id per character, and one equipped item per slot.

**`character_cores`**: `character_id`, `cores`. **`character_coins`**: `character_id`, `coins`, `last_reward`.

**`character_set_bonus`**: the random set bonuses a character has rolled: `character_id`, `tier`, `pieces` (2 or 5), `option` (`crit`, `attack`, `hp`, `regen`, `amplify`), `value`.

**`login_log`**: `user_id`, `event` (`login`, `logout`, `idle_logout`, `password_changed`, `password_reset`), `ip`, `user_agent`, `created_at`. Kept for 180 days.

### 5.2 Item stats

Armor bonuses at tier 1, multiplied by 1, 2 and 3 for tiers 1, 2 and 3:

| Slot | Bonuses |
|---|---|
| Helmet | +15 Vitality, +4 Defense |
| Armor | +30 Vitality, +8 Defense |
| Gloves | +4 Might, +2 Defense |
| Leggings | +2 Luck, +5 Defense |
| Boots | +4 Agility, +3 Defense |

Weapons:

| Class | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| Warrior | Rusty Sword +10 Might | Iron Blade +22 Might | Golden Greatsword +40 Might, +2 Luck |
| Archer | Hunting Bow +8 Might, +3 Agility | Ranger Bow +18 Might, +6 Agility | Golden Longbow +32 Might, +10 Agility, +2 Luck |
| Mage | Apprentice Staff +9 Might, +2 Luck | Arcane Staff +20 Might, +4 Luck | Sun Staff +36 Might, +8 Luck |

Shop prices: armor 50, 200 and 800 coins for tiers 1 to 3. Weapons 75, 300 and 1200. Cores 20 each.

### 5.3 Functions and triggers

| Name | Type | Purpose |
|---|---|---|
| `handle_new_user` | Trigger on `auth.users` | Creates the `profiles` row |
| `get_email_by_username` | Function (anyone) | Returns the email for a username, so login and reset accept usernames |
| `username_available` | Function (anyone) | Registration page "username is free" check |
| `handle_new_character` | Trigger on `characters` | Gives the Starter weapon, 30 cores and 500 coins |
| `grant_starter_items` | Internal | Starter weapon for the class |
| `equip_item`, `unequip_item` | Function (logged in) | Check ownership and class, swap items, and roll set bonuses |
| `refresh_set_bonus`, `set_bonus_value` | Internal | Roll and value the set bonuses |
| `upgrade_item` | Function (logged in) | Spends cores to raise an item by one level |
| `buy_item`, `buy_cores` | Function (logged in) | Spend coins in the shop |
| `claim_kill_reward` | Function (logged in) | +10 coins, at most once per second |
| `log_event` | Function (logged in) | Writes to `login_log` with the IP and browser |

### 5.4 Relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "has one"
  AUTH_USERS ||--o{ CHARACTERS : "owns up to 3"
  AUTH_USERS ||--o{ LOGIN_LOG : "has"
  CHARACTERS ||--o{ CHARACTER_ITEMS : "owns"
  CHARACTERS ||--|| CHARACTER_COINS : "has"
  CHARACTERS ||--|| CHARACTER_CORES : "has"
  CHARACTERS ||--o{ CHARACTER_SET_BONUS : "rolled"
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
| `character_items`, `character_cores`, `character_coins`, `character_set_bonus` | **Read only**, and only their own. All changes go through the secure functions above |
| `login_log` | Read only their own. Entries are written only by `log_event`, so nobody can fake or erase them |

- **Limits are enforced in the database**: 3 character slots, 2000 attribute points, unique names, valid class and gender, one worn item per slot, class-restricted weapons, enough coins and cores, one reward per second.
- **Login protection:** failed-login lockout and a 30-minute idle logout run in the browser, on top of Supabase's own server-side rate limits.
- The **anon key is safe to publish.** The `service_role` key must never be committed.
- Names are written to the page with `textContent`, so a character name cannot inject code.
- Mobile numbers and emails are visible only to their owner.

---

## 7. Project files

```
my-rpg-game/
├── README.md
├── index.html          Login (remember me, resend confirmation, lockout)
├── register.html       Registration
├── forgot.html         Ask for a password-reset code
├── reset.html          Enter the code or open the link, choose a new password
├── terms.html          Terms and Conditions
├── account.html        Profile, change password, sessions, login history
├── landing.html        3 character slots and the 3D select stage
├── create.html         Character creator with 3D preview
├── game.html           3D maps, movement, inventory, skills, shop, portal, minimap
├── model-test.html     Test page for models, outfits, weapons and effects
├── css/
│   └── style.css       Theme for the login, account and landing pages
├── js/
│   ├── config.js       Supabase URL and anon key
│   ├── auth.js         Shared login system (db client, sessions, login, register, reset, logout)
│   ├── char3d.js       The 3D character: body, hair, outfits, weapon, upgrade shine, auras, animation
│   ├── weapons3d.js    Procedural sword, staff and bow in 3 tiers
│   ├── icons.js        SVG icons for every item and the core
│   └── hero.js         Older placeholder hero (the game only still uses one helper from it)
├── models/             About 13 MB
│   ├── animations.glb  21 animations (idle, walk, run, attacks, spells, hit, death, roll...)
│   ├── characters/     male.glb, female.glb (body split into parts so clothes can hide them)
│   ├── hair/           6 hair pieces
│   └── outfits/        Peasant and Ranger outfits for both genders, plus recolored textures
└── sql/                Run in this order on a new project
    ├── part0_core_schema.sql
    ├── part6_items_and_equipment.sql
    ├── part9_upgrades_and_set_bonuses.sql
    ├── part10_coins_and_shop.sql
    └── part11_login_security.sql
```

---

## 8. Game systems in detail

### The 3D character (`js/char3d.js`)
- A character is the shared base body (male or female) with a 65-bone skeleton. Hair, clothes and weapons attach to that skeleton by bone name, so every piece moves with the animations.
- **Skin and hair color** work by tinting textures that were normalised to a fixed brightness. The painted underwear stays dark.
- The body is split into hideable parts (head, torso, arms, hands, thighs, lower legs, feet). Clothing hides the parts it replaces, so skin never pokes through.
- **Hair per gender:** Male: Parted, Buzzed, Parted + beard, Buzzed + beard. Female: Long, Buns, Buzzed, Bald. Hair can show under a helmet.
- The same module is used by the creator, the select screen, the world and the merchant.

### Equipment looks
| Tier | Look | Slots with a 3D model |
|---|---|---|
| 1 Starter | Peasant clothes | armor, pants, boots |
| 2 Iron | Ranger outfit (green and brown) | helmet (hood), armor, gloves (bracers), pants, boots |
| 3 Golden | Ranger outfit recolored tan and gold, plus a shoulder piece | all five |

Tier 1 helmets and gloves exist in the database and add stats, but have no 3D model because the free outfit pack has none.

### Weapons (`js/weapons3d.js`)
A sword (right hand), a staff (right hand) and a bow (left hand), each in 3 tiers with different materials, glowing parts and gems. A class holding a weapon uses its ready stance as its idle pose.

### Animations
Idle and ready stances, walk, run, sword attack, punch (Shield Bash), pistol-style shot (used for the archer, as the free pack has no bow animations) and spell cast. Walk and run speed match the movement speed. Attacks are scaled to each skill's timing.

### Combat formulas
- **Damage** = `(25 + Might x 0.15) x skill multiplier x random 0.9 to 1.1 x (1 + (attack bonus + amplify bonus) / 100)`
- **Critical chance** = `min(75%, 5% + Luck / 2000 x 45% + set crit bonus)`, and a crit deals x1.5.
- **Max health** = `(200 + Vitality x 1.5) x (1 + set HP bonus / 100)`. **Max mana** = class base (Warrior 80, Archer 100, Mage 150) + Might x 0.1.
- **Regeneration:** health 1% of max per second, mana 3 plus 2% of max per second, both plus the set regen bonus.
- **Cooldowns** are shortened by Agility, up to 30%. **Speed:** walk 3.5, run 7, times `1 + Agility / 4000`.
- Stats shown and used include gear bonuses, with +15% per upgrade level.

| Skill | Multiplier | Range or speed | Extra |
|---|---|---|---|
| Slash | x1.0 | 2.9 units, wide cone | none |
| Shield Bash | x0.8 | 2.6 units, cone | Stun 1.5s |
| Power Shot | x1.8 | Arrow, range 32 | none |
| Multi-Shot | x0.75 each | 3 arrows, range 28 | spread |
| Fireball | x1.6 | Orb, range 30 | Explodes, radius 2.6 |
| Frost Nova | x0.9 | Ring, radius 5.6 | Freeze 2s |

Training dummies have 600 health on the meadow and 1000 in the snow valley, and respawn after 5 seconds.

### Set bonuses
Each set (Starter, Iron, Golden) can roll one random bonus at 2 pieces and one at 5 pieces, kept forever once rolled. Values grow with the tier:

| Option | 2 pieces (T1 / T2 / T3) | Full set |
|---|---|---|
| Critical rate | 3% / 5% / 8% | double |
| Attack power | 5% / 8% / 12% | double |
| Max HP | 5% / 8% / 12% | double |
| Auto regen (HP and MP per second) | 0.3% / 0.5% / 0.8% | double |
| Amplify skill damage | full set only | 8% / 14% / 22% |

### Maps (`game.html`)
Each map is one block of data (terrain shape, colors, weather, trees, rocks, spawn, merchant, dummies), so adding a map is easy.

| Map | Look | Notes |
|---|---|---|
| **Sunny Meadow** | Green hills, trees, rocks, a lake | 5 dummies |
| **Frostpeak Valley** | Snow, pine trees, frozen lake, mountains all around, snowfall, fog | 8 tougher dummies |

The terrain is generated from a height function. Trees and rocks are instanced for speed, with simple circle collisions. The **minimap** is drawn from the same terrain data. **Click to move** casts a ray from the mouse to the terrain.

### Merchant and coins
The merchant is a 3D character built with the same module. The shop lists every item with its icon and price (hover for details, click to buy). Coins come from the starting 500 and from destroyed dummies.

---

## 9. Set it up from scratch

You need free accounts on **GitHub**, **Supabase** and **Brevo**.

### Step 1: GitHub
1. Create a **public** repository (for example `my-rpg-game`).
2. Upload everything from section 7, keeping the `css`, `js`, `models` and `sql` folders.
3. Go to **Settings, Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.

### Step 2: Supabase project
1. Create a project (Singapore is closest for the Philippines).
2. In **Authentication, URL Configuration**, set **Site URL** to your GitHub Pages address and add `https://<your-username>.github.io/<repo-name>/**` to **Redirect URLs**.
3. In **Project Settings, API**, copy the **Project URL** and the **anon public key**.
4. In **Authentication, Providers, Email**, set the minimum password length to 8 and keep **Confirm email** on.

### Step 3: Database
In **SQL Editor, New query**, run these files **in this order**, each one once:
1. `sql/part0_core_schema.sql`
2. `sql/part6_items_and_equipment.sql`
3. `sql/part9_upgrades_and_set_bonuses.sql`
4. `sql/part10_coins_and_shop.sql`
5. `sql/part11_login_security.sql`

Check **Table Editor**: you should see `profiles`, `characters`, `items` (24 rows), `character_items`, `character_cores`, `character_coins`, `character_set_bonus` and `login_log`.

### Step 4: Connect the code
Open `js/config.js` and paste your **Project URL** and **anon public key**.

### Step 5: Email
1. In **Brevo**, verify a sender email and create an **SMTP key** (SMTP & API page). Note the SMTP login, which looks like `xxxx@smtp-brevo.com`.
2. In Supabase, go to **Authentication, Emails, SMTP Settings**. Turn on custom SMTP: host `smtp-relay.brevo.com`, port `587`, username = the Brevo SMTP login, password = the SMTP key, sender = your verified sender.
3. Go to **Authentication, Emails, Templates, Reset password** and use a body that shows the code:
```html
<h2>Reset your password</h2>
<p>Your reset code is:</p>
<h1 style="letter-spacing:4px">{{ .Token }}</h1>
<p>Go to the reset page, enter this code, and choose a new password.</p>
<p>If you did not ask for this, ignore this email.</p>
<p><a href="{{ .ConfirmationURL }}">Or open this link instead</a></p>
```

### Updating the game
Edit or upload files on GitHub and commit. GitHub Pages redeploys in about a minute. Press `Ctrl + Shift + R` to bypass the browser cache. `js/char3d.js` has a version number near the top (`V = "?v=6"`). Raise it whenever you replace a model file, so browsers download the new one.

### Where the 3D models came from
The models were prepared from three free Quaternius packs: the base bodies and hair, the fantasy outfits and the animation library. They were converted to single `.glb` files, with textures shrunk to 1024 pixels. The bodies were split into parts, the skin and hair textures were normalised so the game can tint them, and only the animations the game needs were kept. The conversion scripts are not part of the repo. To add more outfits, the same steps are needed.

---

## 10. Troubleshooting

| Problem | Cause and fix |
|---|---|
| "Invalid API key" | `config.js` anon key is wrong or has spaces |
| Registration says "Check your email" but nothing arrives | Check spam. Check **Brevo, Transactional, Logs** and **Supabase, Logs, Auth Logs**. A **hard bounce** means the email was mistyped |
| "Error sending confirmation email" | SMTP username, key or sender is wrong. The username must be the Brevo SMTP login |
| Password reset link gives a 404 or does not work | Brevo wraps email links in a tracking redirect that can break them. Use the **code** from the email on `reset.html` instead. Also check that `reset.html` is uploaded |
| Reset code is "not valid or has expired" | Codes expire and can be used once. Ask for a new one on `forgot.html`. Check the template shows `{{ .Token }}` |
| Registering says username or email is taken | An earlier unconfirmed attempt exists. Delete it under **Authentication, Users** |
| "Too many attempts" on login | The lockout after 5 wrong passwords. Wait for the countdown |
| A message says the character file is OLD | `male.glb` or `female.glb` on GitHub is the old version. Upload the new one |
| Inventory says "not available" | The items SQL did not run |
| No Upgrade buttons, set bonuses or cores | `part9` SQL has not run |
| Shop says "not ready yet" | `part10` SQL has not run |
| Activity log says to run the SQL | `part11` SQL has not run |
| Start says the map is not built | `game.html` is missing |
| Black 3D area | The browser blocks WebGL. Try Chrome or Edge and check the console (F12) |
| Old page after an update | Hard refresh with `Ctrl + Shift + R` |
| The site stops after a quiet week | Supabase free projects pause after about a week of inactivity. Open the dashboard and click **Restore** |
| Weapon looks wrongly held | The bow has no real animation. Use the weapon-fit sliders on `model-test.html` and tell the developer the numbers |

---

## 11. Known limitations

- **Solo only.** Combat, damage, enemy health and coin rewards run in the browser, so a technical player could tamper with them. The database limits rewards to one per second. A competitive or multiplayer version needs server-side combat.
- Players can edit their own `characters` row (needed for creating and deleting), so level and attributes are not tamper-proof.
- The lockout and idle logout are browser-side conveniences. The real protection is Supabase's server-side rate limits. Consider turning on CAPTCHA under **Authentication, Attack Protection** for a public launch.
- Account deletion is not built. It needs a server-side tool.
- The free outfit pack has only two outfits (Peasant and Ranger), so tier 1 has no helmet or gloves model.
- The archer uses a pistol-style animation because the pack has no bow animations.
- Brevo tracking links cannot be disabled on the free plan, which is why password reset uses a code.
- No sound, no other players, and enemies are training dummies that do not fight back. Defense and Vitality do not matter for survival yet.
- No pinch-to-zoom on phones. Your current map is not saved between sessions.
- The Terms and Conditions text is a simple starter and not legal advice.

---

## 12. Roadmap

1. **Monsters that move and fight back**, with player damage, defense, loot and XP.
2. **More outfits and weapon animations**, including real bow animations and tier 1 helmets and gloves.
3. **A chat window**, party and other players (Supabase Realtime).
4. **More maps** (desert, dungeon, night forest) with their own enemies, and saving the current map.
5. **Server-side checks** for combat and rewards, so rankings are fair.
6. **Account deletion**, CAPTCHA, and a custom email domain.
7. **Sound and music.**

---

## 13. Credits and licenses

Built step by step with Claude (by Anthropic) as an AI pair programmer.

- **3D assets:** [Quaternius](https://quaternius.com/) packs *Universal Base Characters (Standard)*, *Modular Character Outfits - Fantasy (Standard)* and *Universal Animation Library (Standard)*, licensed **CC0 1.0** (public domain). Please consider supporting the artist.
- **Libraries:** [Three.js](https://threejs.org/) (MIT), [Supabase](https://supabase.com/) and supabase-js (Apache 2.0 and MIT), fonts from Google Fonts (Open Font License).
- Weapons, item icons, the maps and the effects are original and generated in code.

No license has been chosen for this project's own code yet. Add a `LICENSE` file if you want others to use or modify it.
