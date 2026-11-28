NBA Live '96 (Sega Genesis) Roster & ROM Editor
​A lightweight, browser-based roster, team string, and roster sequence slot editor for the Sega Genesis version of NBA Live '96, built to run locally in your browser and host cleanly on GitHub Pages.
​Repository Files
​Place these files in the root of your repository:
​index.html — Browser UI for loading .bin ROMs and .csv rosters, editing team strings and roster sequence slots, browsing/editing all 470 players, exporting .csv/.xls, and downloading patched ROMs.
​editor.js — Core ES module for parsing the 470-player pointer table (0x09ae82), 35-team blocks (0x09bcec–0x09c6d6), and roster sequence slots (0x09b60e+), exporting .csv and .xls, injecting edits into a ROM, and recalculating the Sega Genesis checksum (0x018e–0x018f).
​styles.css — Visual layout and responsive styling for the editor interface.
​README.md — Project documentation and setup guide.
​Publishing with GitHub Pages
​1. Ensure index.html, editor.js, styles.css, and README.md are committed to the root of your repository.
​2. In your GitHub repository, open Settings > Pages.
​3. Under Build and deployment, select Deploy from a branch, choose your branch (typically main) and / (root) folder, and save.
​4. Open your published https://<your-username>.github.io/<repo-name>/ URL. All ROM and CSV processing runs locally in browser memory.
​Usage Notes & Safety
​Keep an unmodified ROM backup: Always keep a safe backup of your original .bin ROM before testing edits.
​Watch byte limits: Player names and team strings are written in place as null-terminated strings, and roster sequence entries are 16-bit big-endian values (0–469 or sentinel 511 / 0x01ff). Stay within each slot's available byte span.
​Do not upload ROMs to GitHub: Never commit copyrighted Sega Genesis .bin ROM files to a repository.
​Test in an emulator: Always test generated .bin files in a Genesis emulator first.
