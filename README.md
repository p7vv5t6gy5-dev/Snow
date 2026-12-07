# Snow

A phone app for snow conditions at Rusutsu, Niseko, Kiroro, Zao Onsen, Cardrona and Perisher. Each resort takes the look of its local signage. It runs as a web page that you add to your iPhone home screen. It's hosted free on GitHub Pages and needs no App Store.

## What it shows

- **Live cams** for each area, with the last 24 hours of hourly snapshots underneath (tap one to view it).
- **Resort report** for Rusutsu: base depth, new snow, temperature, snow quality and run status, from rusutsu.com.
- **Forecast** for every resort from Open-Meteo: 72-hour snowfall, a 7-day chart and a 48-hour hourly view.
- **Trail map** for Rusutsu: lifts and runs drawn on a map of the three mountains, coloured by live status from rusutsu.com, with lift hours and run difficulty. Maps live in `maps.js`; a resort without one simply has no Map tab.
- **Trip countdown.** Rusutsu is set to 1 February 2027. Add trips for the other resorts in the app; these are saved per phone.

| Resort | Cams | Snapshots | Resort report |
|---|---|---|---|
| Rusutsu | 4 still cams | Yes | Yes |
| Niseko | 4 YouTube live streams | Yes (stream thumbnails) | Link to resort page |
| Kiroro | 4 still cams | Yes | Link to resort page |
| Perisher | 4 still cams | Yes | Link to resort page |
| Zao Onsen, Cardrona | Link to resort's cam page | No | Link to resort page |

## One-time setup (about 15 minutes, on a computer)

1. **Make a GitHub account** at github.com, free, if you don't have one.
2. **Create a repository.** Click **+** (top right) → **New repository**. Name it `snow` and set it to **Public**; free GitHub Pages needs a public repo. Leave every box unticked and click **Create repository**.
3. **Upload the files.** On the new repo's page, click **uploading an existing file**. Unzip `snow-app.zip`, open the `snow-app` folder, select everything inside it and drag it onto the page. Click **Commit changes**.
4. **Check the hidden folder came across.** Mac and Windows hide folders that start with a dot, so `.github` often gets left behind. In the repo you should see a `.github` folder. If it's missing:
   - Click **Add file → Create new file**, type `.github/workflows/update.yml` as the name, paste in the contents of that file from the zip, and click **Commit changes**.
   - Do the same for `.github/workflows/keepalive.yml`.
5. **Turn on Pages.** Go to **Settings → Pages**. Under *Build and deployment*, set **Source** to **GitHub Actions**.
6. **Run it once.** Open the **Actions** tab, click **Update snow app** on the left, then **Run workflow → Run workflow**. After a minute or two it shows a green tick. A red cross from an earlier run, made before you turned on Pages, is fine to ignore.
7. **Your link** is `https://<your-github-username>.github.io/snow/`. It's also shown under **Settings → Pages**.

After that, it updates itself every 30 minutes.

## Put it on an iPhone (do this on both phones)

1. Open the link in **Safari**.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open it from the home screen icon. It runs full-screen like an app.

To share it, send the link to the other person (Messages is fine) and they follow the same three steps.

## Good to know

- **Snapshots** start filling in after the first hour and reach 24 hours after a day.
- **Updating while you're in the app:** it refreshes the cams every 5 minutes and when you switch back to it. Tap **refresh** under the resort name to update straight away.
- **Off-season resorts:** Cardrona and Perisher are closed until June, so their cams may show "back online soon" images.
- **Niseko's streams** are YouTube live streams the resort turns on and off. The update job picks up new stream links from niseko.ne.jp automatically.
- **Keeping the updates running:** GitHub pauses scheduled jobs in repos with no activity for 60 days. The `keepalive` job makes a small commit monthly so that never happens.
- **If the Rusutsu report stops updating**, Rusutsu has probably changed its website. Open **Actions**, open the latest run and look for "Rusutsu report failed". The app keeps showing the last good report until it's fixed.

## Adding a resort

Everything about a resort lives in one entry in `config.js`: location, cams, labels and its look (colours, fonts and sign styles). The top of that file explains each field.

1. Copy an existing entry that's close to what you want, give it a new `id`, and change the details.
2. Upload the new `config.js` with **Add file → Upload files**. The app updates within a couple of minutes.

Still-image cams get hourly snapshots automatically. The only time another file changes is when a resort gets its own snow-report reader in `scripts/update.py`.
