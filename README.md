# Blossoms 2027

The joint Computer Science Engineering and Architecture exhibition for CHRIST University, Kengeri Campus.

## Run locally

Use Node.js 24.x and npm.

```sh
npm ci
npm run dev
```

For the deployable version, run `npm run build` and then `npm run preview`.

## Update festival details

Edit **`content.js`** for festival metadata, collaboration copy, team members, festival coordinators, photos, social links, gallery captions, events, faculty coordinators, entry limits, certificates, and the feedback email. Blank fields display pending information. Unconfirmed events carry `sample: true`; remove that flag only when replacing an entry with confirmed information. Enter deanery and finals dates, times, and venues separately. The judging brief lists **10 November 2027** as the website launch deadline.

Put replacement images in `public/assets/` and enter their browser paths such as `/assets/team-photo.webp` in the content file. Place a dedicated feedback inbox in `participation.feedbackEmail` to enable the private email link. Add social links as objects with `label` and `url`.

## Lanterns and imagery

The full-screen lantern reveal runs once per browser tab. Visitors can skip it. Reduced-motion visitors go straight to the page. Edit `lanterns.js` to adjust the lantern count or timing.

Hero and setting images are referenced in `index.html`. Programme and gallery photos are configured in `content.js`. The included scenes are illustrative concept images.

## Deploy to Vercel

Import the source repository. Select the folder containing `package.json` as the root directory. The included `vercel.json` configures the **Vite** preset, `npm ci` install command, `npm run build` build command, and `dist` output directory. Select **Node.js 24.x**. No environment variables are needed.

