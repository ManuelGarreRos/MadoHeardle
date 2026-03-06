# Heardle Template

Forked from [Shizerq](https://github.com/Shizerq/sluchajfun) 
Clone of famous [Heardle](https://heardle.app) - "that daily music game". <br />
Uses through the YouTube iFrame API.

4/28/22 - issues with video availability

# Building (default React stuff)

In the project directory, you can run:

### `yarn`
Installs all the required dependencies.

### `yarn start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `yarn build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

## Playlist Helper Script

You can generate a JSON array compatible with `src/constants/songs.ts` from a YouTube playlist:

```bash
YOUTUBE_API_KEY=your_api_key yarn playlist:to-songs "https://www.youtube.com/playlist?list=PLAYLIST_ID"
```

Optional flags:
- `--out <file>` write JSON to a file
- `--raw-title` keep full video titles (skip title cleanup)

Example:

```bash
YOUTUBE_API_KEY=your_api_key yarn playlist:to-songs PL123 --out songs.generated.json
```

### No-API version with `yt-dlp`

If you prefer not to use the YouTube API:

```bash
yarn playlist:to-songs:ytdlp "https://www.youtube.com/playlist?list=PLAYLIST_ID"
```

Optional:

```bash
yarn playlist:to-songs:ytdlp PL123 --out songs.generated.json
```

This script maps the video title to both `artist` and `name`.
