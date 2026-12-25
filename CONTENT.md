# Content

All puzzle packs for teacher review, per design.md section 6.1. Each row is
one puzzle: category, accepted answer (plus any aliases), and the clue
words in reveal order (vaguest first). Edit any of these in the puzzle
editor at `/editor`, or directly in the pack's JSON file under
`public/packs/`.

## Christmas Films (`xmas-films`, 15 puzzles)

| Answer | Aliases | Words (vaguest → most obvious) |
|---|---|---|
| Home Alone | | Family, Airport, Pizza, Attic, Church, Tarantula, Paint tins, Burglars, Kevin, McCallister |
| Elf | | North Pole, Syrup, Adoption, New York, Department store, Four food groups, Santa, Buddy, Yellow tights, Narwhal |
| The Polar Express | Polar Express | Pyjamas, Steam, Ticket, North Pole, Conductor, Hot chocolate, Golden bell, Hero boy, Reindeer, Santa |
| Gremlins | | Mogwai, Pet shop, Midnight, Water, Bright light, Stripe, Gizmo, Blender, Microwave, Chinatown |
| Die Hard | | Los Angeles, Office party, Skyscraper, Barefoot, Vents, Terrorists, Vest, Yippee-ki-yay, John McClane, Nakatomi Plaza |
| It's a Wonderful Life | | Bridge, Guardian angel, Bedford Falls, Wish, Building society, Bell rings, Black and white, George Bailey, Clarence, Zuzu's petals |
| A Christmas Carol | | Miser, Chains, Counting house, Three spirits, Candlelit, Humbug, Clerk, Tiny Tim, Victorian London, Scrooge |
| The Muppet Christmas Carol | Muppet Christmas Carol | Puppets, Narrator pig, Frog clerk, Counting house, Three spirits, Humbug, Singing, Felt characters, Kermit, Gonzo narrates |
| National Lampoon's Christmas Vacation | Christmas Vacation | Lights, Cousin Eddie, Fuse box, Turkey, Squirrel, Sledging, Suburban house, Relatives, Griswold, Office bonus |
| The Nightmare Before Christmas | Nightmare Before Christmas | Stop motion, Pumpkin King, Spiral hill, Ragdoll, Present sacks, Bone-shaped, Skeleton, Halloween Town, Jack Skellington, Sandy Claws |
| Miracle on 34th Street | | Parade, Department store, Courtroom, Letters, Post office, White beard, Skeptical mother, Kris Kringle, Macy's, Real Santa |
| Love Actually | | Airport arrivals, Cue cards, Prime minister, Interlocking stories, Nativity play, Number one single, Lobster, Portuguese housekeeper, Downing Street, Billy Mack |
| The Grinch | How the Grinch Stole Christmas | Cave, Whoville, Small heart, Green fur, Stolen presents, Sleigh down chimney, Dog named Max, Grouchy, Mount Crumpit, Roast beast |
| Arthur Christmas | | North Pole base, High-tech sleigh, Forgotten present, Reindeer sleigh, Youngest son, Grandsanta, Elves, Wrapping paper, Mission control, Bicycle |
| Klaus | | Postman, Feuding town, Remote island, Toymaker, Letters to send, Chimney deliveries, Animated, Fishermen, Woodcutter, Lighthouse |

## Books (`books`, 171 puzzles)

Expanded by the user from the original 15 (picture books through to YA and
adult-crossover classics). All 171 pass `lib/validatePack.js` after a
content review fixed 109 puzzles where a clue word accidentally reused part
of the title (e.g. "Afternoon tea" for *The Tiger Who Came to Tea*) with
genuine, book-specific replacement clues. See `public/packs/books.json` for
every puzzle's full answer, aliases and clue list.

## Films (`films`, 261 puzzles)

New pack covering mainstream blockbusters and franchises, distinct from the
separate, unchanged `xmas-films` pack above. All 261 pass
`lib/validatePack.js` after a content review fixed 135 puzzles, mostly
franchise/character names (e.g. "Thor", "Avengers") reused as clues across
sibling entries in the same franchise — replaced with clues specific to
that film so siblings stay distinguishable. See `public/packs/films.json`
for every puzzle's full answer, aliases and clue list.

## Superheroes (`superheroes`, 275 puzzles)

New pack. All 275 puzzles originally included their own literal answer as
one of their clue words (e.g. the Spider-Man puzzle listed "Spider-Man" as
a clue) — a systemic authoring slip rather than a one-off. Fixed by
removing the giveaway word from every puzzle and writing genuine
replacement clues (character names, origin details, nemeses, visual
traits) for the 45 puzzles that dropped below the 8-word minimum as a
result. All 275 now pass `lib/validatePack.js`. See
`public/packs/superheroes.json` for every puzzle's full answer, aliases and
clue list.

## Computing (496 puzzles across 7 packs)

Replaces the original 8-puzzle "Computing Starter" pack. Split into seven
subject-area packs so a specific lesson can draw on just the relevant pack,
rather than one big grab-bag. Each is listed below by pack and category;
see the pack's own JSON file under `public/packs/` for every puzzle's full
clue list, or open it in the editor at `/editor`.

Pitched at BTec Level 2/3, T-Level and GCSE Computer Science. A handful of
terms from the original student-supplied list were judged too advanced or
niche for these levels and removed rather than kept in (e.g. `ETL`/`ELT`,
`ACID`, `WET code` — degree-level data engineering and software engineering
jargon not generally taught at this level).

### Computing: Programming & Algorithms (`computing-programming`, 99 puzzles)

Programming fundamentals · Control structures · Algorithms · Functions and
modularity · Collections and data structures · Object-oriented programming
· Programming languages and tools · Programming principles · Errors and
data integrity · Number systems and logic.

### Computing: Web, Databases & Data (`computing-data`, 89 puzzles)

Web development · Databases · Data analysis · Data visualisation and
statistics · Data acquisition and preparation · Data quality and
governance · Data modelling and databases advanced · Spreadsheet and
business intelligence · Research and communication · Graphics, media and
content.

### Computing: Networking (`computing-networking`, 49 puzzles)

Networking concepts · Network hardware · Network addressing and protocols
· Network security and services · Network cabling.

### Computing: Hardware & Systems (`computing-hardware`, 100 puzzles)

Hardware components · Storage and peripherals · Operating systems · Cloud
and virtualisation · Digital systems and architecture · Data representation
· Media and compression · Computer systems performance · Installation and
maintenance · Digital support and service management.

### Computing: Cyber Security (`computing-cybersecurity`, 60 puzzles)

Cyber security threats · Social engineering and attacks · Security
controls · Security governance and law · Cyber security operations ·
Threat intelligence and resilience.

### Computing: Project, Design & Testing (`computing-project`, 59 puzzles)

Software development lifecycle · Requirements and project management ·
Design and user experience · Testing and quality assurance · Testing
techniques and debugging · DevOps and code quality.

### Computing: Digital Society & Emerging Tech (`computing-society`, 40 puzzles)

Ethics, law and professional practice · Digital business and service
delivery · Emerging technology and IoT · Digital inclusion and
accessibility.

All packs pass `lib/validatePack.js` (8–15 unique, non-blank words; no word
gives away a significant word from the answer). Several computing answers
are marked `strict` where a one-letter slip changes the meaning (e.g.
`HTTPS` vs `HTTP`, `SQL Injection`, `Phishing`, `DHCP`, `DNS`, `TCP`, `UDP`,
`ARP`, `ICMP`, `NAT`, `SSH`, `FTP`, `SFTP`, `TLS`).
