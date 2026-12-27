# barnabyskinner.com

Minimalist personal website for Barnaby Skinner — Deputy Editor-in-Chief (*Stellvertretender Chefredaktor*) at *Neue Zürcher Zeitung* (NZZ).

## Structure

- `/` (`index.html`) — Frontpage with five sections: **Writing**, **Speaking**, **Analysing**, **Visualising**, and **Training**
- `/bio/` (`bio/index.html`) — Short bilingual biography with English / German toggle and portrait
- `/contact/` (`contact/index.html`) — Email and social profiles
- `assets/css/style.css`, `assets/js/site.js`, `assets/img/barnaby-skinner.jpg` — Shared styles, client-side EN/DE language switcher, and portrait

## Local Preview

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Deploying Updates

Run the helper script from the project folder:

```bash
./deploy.sh "Short description of changes"
```

You can also run `./deploy.sh` without a message to use a timestamped commit message. It commits your changes and pushes to `main`, which triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and updates GitHub Pages automatically in ~20 seconds.
