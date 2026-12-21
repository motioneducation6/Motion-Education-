# Contributing to Postlane

## Report an issue

Include your browser, how you opened the app, the shortest steps that reproduce the problem and what you expected. Use made-up content in examples. Please omit private plans, credentials and backup files.

## Make a change

1. Work on a branch and keep the change focused.
2. Keep the app usable by opening index.html directly, without network access.
3. Add a test in planner.test.js for changes to dates, backups, tags or CSV formatting. Run `node --test planner.test.js` with Node.js 20 or later.
4. Explain the user-facing effect and list the checks you ran in your pull request. Include an example using fictional data for visual changes.

## Browser checklist

Use a fresh test profile and disposable content. Keep a backup of real plans.

- Create and edit a post with a multiline caption, an emoji and a Hindi hashtag. Reload and check the saved text.
- Change the date in both Week and List. Move across a month boundary and use Today to return.
- Save a hashtag set, insert it twice, and check that the second insertion adds no duplicates.
- Start a draft from an idea. Confirm the idea remains in the bank.
- Switch platforms, duplicate a post, and check that the new card is a draft.
- Export CSV and a JSON backup. Remove samples, restore the backup and check all three sections.
- Try an invalid backup and verify that it leaves the workspace unchanged.
- Check keyboard navigation, a narrow phone layout and offline operation.

When the backup format changes, include a migration path for existing users. Avoid logging the contents of drafts.
