NBA Live '96 Roster & ROM Editor

​This project provides a browser-based roster, team, and ROM editing tool for the Sega Genesis version of NBA Live '96. Everything runs locally in your browser so you can load a .bin ROM or .csv roster file, inspect and update player records, edit team text fields, adjust roster sequence slots starting at 0x09B60E, export .csv or .xls files, inject updates back into a .bin ROM, and recalculate the 16-bit Sega Genesis checksum at 0x018E automatically.

​The repository root contains four main files that work together for GitHub Pages hosting. index.html provides the user interface and connects the controls to the application logic, editor.js handles binary ROM parsing, data export, ROM injection, and checksum calculation, styles.css styles the layout and tables, and README.md documents how to use and host the project.

​To host the editor on GitHub Pages, place index.html, editor.js, styles.css, and README.md directly in the root folder of your repository. Open your repository settings, go to the Pages section, choose to deploy from a branch, select your main branch and / (root) folder, and save to publish the site.

​Always keep an unmodified backup copy of your original .bin ROM before making edits so you can easily recover if an experiment goes wrong. Do not upload copyrighted ROM files or personal working roster exports to your public GitHub repository.
