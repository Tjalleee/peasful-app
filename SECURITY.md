# Reporting a security problem

Please don't open a public issue. Use **Security > Report a vulnerability** on GitHub, so only the maintainers see it.

Tell us what you found, how to repeat it and what could happen. We aim to answer within a week, fix serious problems first and credit you if you like. Please don't look at other people's data while testing.

The app has no server and stores everything on the phone. The parts that matter most are locked backups (`js/backup.js`), links from others (`js/pod.js`, `js/cookbook.js`), place data (`js/places.js`) and the escaping of text in `js/app.js`.
