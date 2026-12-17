# Prasoona Venugopal - Portfolio

Plain HTML, CSS and JavaScript. No build step and no libraries.

## Run it
- Unzip and double-click `index.html`, or
- In this folder run `python -m http.server 8000` and open http://localhost:8000

## Structure
    index.html            single page with all sections
    css/style.css         main styles
    css/responsive.css    breakpoints and reduced motion
    js/script.js          one small function per feature
    images/               profile.jpg, project1.png and project2.png (placeholders), icons/
    assets/resume.pdf     your uploaded resume

## Before you publish
1. **Check your email address.** The resume says `prasooonaprasoona74@gmail.com` (three "o"s).
2. **Photo:** your photo is in `images/profile.jpg`. To change it, use a square photo with the same name.
3. **Project screenshots:** replace `images/project1.png` and `project2.png` (16:9).
4. **Links:** in `index.html`, search `data-placeholder` and replace `href="#"` with your
   LinkedIn, GitHub, demo and repository URLs. Add `target="_blank" rel="noopener"`.
   LinkedIn and GitHub appear twice (hero and footer).
5. **Skill percentages:** set `data-level="80"` (0-100) on each `<li class="skill">`.
   Then edit the line under the "Skills" heading that mentions `--%`.
6. **Empty skill cards** (Frontend, Backend, Cloud, DevOps, Soft skills): fill them in,
   or delete the `<article>` for any that do not apply.
7. **Map:** swap the `<div class="map">` for a Google Maps embed `<iframe loading="lazy">`.
8. **Phone number:** it is visible on the page and in the resume. Remove it if you do not
   want it public.

## Contact form
There is no server. A valid form opens the visitor's email app with the message filled in.

## Deploy
Upload the folder contents to GitHub Pages, Netlify or any static host.
Fonts load from Google Fonts, with system fonts as the offline fallback.
Portfolio website deployment setup.
