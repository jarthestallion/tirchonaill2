# Viewing profile preview

Open `profile-preview.html` on GitHub Pages to view the standalone Viewing
Profile design test. It uses the index header, footer, arc artwork, Mabinogi
emblem, palette, and Board Wrapper navigation.

The page is generated from `skin/templates/profile-preview-content.html` by
`scripts/build-profile-preview.py` and styled by
`skin/css/profile-preview.css`.

The profile preview uses the pre-made Rowan Alby sample from Canol and keeps
the Nicki Minaj face-claim example. Faith and other profile details are
demonstration placeholders. Village & Affiliations, paper-textured Appearance,
and Kismet are styled to match the supplied design references. The lower row
pairs a wide overview panel with a narrower Talents & Titles sidebar. Those
details are sample content, not live profile data.
Long Appearance and Kismet notes can be expanded by clicking their text.
The activity panel's post and thread counts match the thread preview.
Rowan's Ability Points and collection contents in the inventory dialog are examples.

The overview and tracker buttons use Phosphor icons (license in
`assets/images/icons/phosphor/LICENSE`). The tracker tab uses FizzyElf's
JCink auto-tracker; see `docs/jcink-profile-tracker.md` for setup. The static
preview cannot search JCink threads.
The outline profile icon opens the amendment preview, which includes example
writer information, including age, and a separate face-claim panel. Amendment requests are not
connected.

This preview is not yet a paste-ready JCink Member Profile template. Live
profile variables and profile-template tags must be supplied before integration.
