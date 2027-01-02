# تُرْجُمان — Online Deployment

## Hosting target

The public project site is intended to be served by GitHub Pages at:

`https://almaliki89.github.io/turjuman/`

The repository is public, and GitHub Pages is available for public repositories on GitHub Free. The first deployment requires the repository publishing source to be enabled once.

## One-time GitHub setting

Open the repository **Settings → Pages**:

`https://github.com/almaliki89/turjuman/settings/pages`

Under **Build and deployment → Source**, select **GitHub Actions**.

This setting is controlled by repository Settings and is not changed by a source-code commit.

## Automatic publishing

After the Pages source is set to GitHub Actions:

- Pull requests build and validate the deployable website artifact, but do not publish it.
- A successful push to `main` builds and deploys the public site.
- A manual run of **Turjuman Website (GitHub Pages)** can redeploy the current `main` revision.
- The workflow uses `windows-latest`; it does not add an Ubuntu runner.

## Public artifact boundary

`npm run build:pages` prepares the `site/` directory. Only the runtime website is copied: HTML pages, CSS, JavaScript, learning data, fonts, visual assets, and the local Three.js runtime.

The public artifact intentionally excludes repository and development material such as tests, audit reports, design explorations, source-only artwork, GitHub workflow files, package manifests, and server internals.

The staging script also checks local HTML links, script/style references, CSS asset URLs, and the required dynamic learning-unit and Three.js files before uploading the artifact.

## Current application data model

The published product is the current client-side learning application. Learner preferences, bookmarks, annotations, translation drafts, and progress are stored in browser `localStorage`.

Therefore:
- Each learner can access the website online from a browser.
- Local browser data remains on that browser and device.
- Cross-device synchronization, shared accounts, and centralized learner records are not part of this static deployment.
- Introducing those features later requires a secured backend and database; they must not be implied by the public website launch.

## Custom domain

A custom domain can be connected later through **Settings → Pages → Custom domain**. The default GitHub Pages URL remains valid unless a custom domain is configured.
