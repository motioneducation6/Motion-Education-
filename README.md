# Postlane

A weekly social media planner that runs offline. Collect ideas, write captions and choose a time for each post across Instagram, YouTube, LinkedIn, Facebook and X. No account, API keys, dependencies or build step are needed.

## Start in a minute

1. Download the source code and extract the ZIP.
2. Open **index.html** in a recent browser. Keep the other files beside it.
3. Try moving a sample card to another day. Click a post to edit the caption and date. On a small screen, use **List** and tap a row to edit it.
4. Choose **Data → Remove samples** whenever you are ready. This keeps posts you created and samples you edited.

## Plan a week

| Task | How |
| --- | --- |
| Capture a rough idea | Open **Idea bank → New idea**. Later, choose **Plan post** to turn it into a draft while keeping the idea. |
| Plan a series | Create a post, then reopen it and choose **Duplicate as draft**. Change the platform, format, date and copy before saving. |
| Reuse tags | Save a group in **Hashtag sets**. Pick it from **+ Hashtags** below a caption. Existing hashtags are skipped. |
| Check the queue | Filter by platform, search the selected week or click a status below the board. Click the date range to jump weeks. |
| Publish manually | Copy the caption, publish on the platform and mark the card **Posted**. Postlane does not connect to any social account. |
| Share the plan | Choose **Data → Export posts as CSV** for a spreadsheet of all posts. Review private drafts before sharing. |

The calendar starts on Monday. Dates and times are local and stay as entered. The time is a planning field. There is no automatic publisher or notification service. Press **Ctrl+Enter** or **Cmd+Enter** to save an entry.

## Keep your work

Postlane stores entries in the current browser's local storage. Saved drafts do not change the source files. Moving a file, switching browsers, using private mode or clearing browsing data can make local drafts unavailable. If persistent storage is unavailable, a warning appears.

- Choose **Data → Save JSON backup** before moving the app or clearing browser data. Keep the file private.
- Choose **Data → Restore JSON backup** to load a backup. Check the counts and save a copy of the old workspace before confirming replacement.
- JSON contains posts, ideas and hashtag sets. CSV contains posts only and is for spreadsheet review.
- Use one editor tab at a time. There is no cloud sync or account recovery.

## Development

| File | Purpose |
| --- | --- |
| [index.html](index.html) and [styles.css](styles.css) | App structure, desktop and mobile layouts |
| [planner.js](planner.js) | Calendar, hashtag cleanup, sample content, validation and CSV export |
| [art.js](art.js) | Local SVG cover designs |
| [app.js](app.js) | Editor, filters, drag and drop, browser storage, backup and restore |
| [planner.test.js](planner.test.js) | Automated tests using the Node.js standard library |
| [build.mjs](build.mjs) | Optional single-file export |

Developers with Node.js 20 or later can run the tests and generate a portable HTML copy from the project directory.

```sh
node --test planner.test.js
node build.mjs
```

The second command generates **Postlane.html** with the styles and scripts included. The original source files remain unchanged. Make a JSON backup before switching between the original and standalone versions.

See [Contributing](CONTRIBUTING.md) for the manual test checklist. The first implementation was developed with AI assistance.

## License

[MIT](LICENSE). The social platform names and marks identify the channels you can plan for. Postlane is independent of those platforms.
