# Requirements — My Love, Our Story

## User request
- Build a romantic gift website for the user's wife, inspired by the supplied sibling-love site but focused on their relationship. The user plans to put the Next.js project on GitHub later.
- The wife's name is **Hema**. No couple photos or private memories have been supplied.
- Make all website copy English. Keep editable affectionate titles, a love letter, promises, photo gallery, animations, and love meter.
- The relationship began on September 29 and they celebrate every 29th. The user said three months were complete on December 29, 2026; September 29, 2026 is an editable, explicitly inferred default, not a confirmed year. Mark the three-month milestone and create a larger first-anniversary celebration (September 29, 2027 if the inferred date is right).
- Add a dedicated page that expresses the user's love for Hema, with an immersive pink/heart visual design and rich animations throughout the site.

## Product requirements
- English throughout visible content, including metadata, controls, statuses, accessible labels, and backup/restore feedback.
- Provide two connected routes: the main relationship scrapbook and a dedicated **For Hema** love page with a reveal interaction, romantic message, animated hearts, and a return path to the main story.
- Use Hema as the default name because the user supplied it. Do not invent personal memories, locations, or biographical traits.
- Main page retains the love letter, photo memories, recurring monthly celebration, three-month milestone, first-anniversary countdown/celebration, promises, love meter, and customization area.
- Add pink romantic accents, ambient heart/sparkle motion, animated page entrances/cards, and a richer animated celebration. Keep animation graceful, responsive, and non-blocking; honor `prefers-reduced-motion`.
- Let the user edit names, letter, hero line, relationship start date, promises, photo captions, and photos. Photos are browser-local, resizable, and removable.
- Preserve customization in IndexedDB and support JSON export/import. Accept older backups with no date field and migrate only exact known starter defaults; retain custom user content. The public seed remains a portable static gift mechanism. Explain that local browser photos do not automatically transfer to a recipient's device.
- Keep the site frontend-only with static export. Do not publish or push to the user's personal GitHub unless separately requested.
- Keep the inferred date caveat visible while the inferred default remains selected; date stays editable.

## Platform constraint
The project is a Next.js App Router site using static export (`out/`) and the bound Webdev Preview. It requires no account, database, or server. Do not claim public publication or a personal GitHub push unless separately completed.
