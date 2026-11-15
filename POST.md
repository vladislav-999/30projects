# Instagram carousel — Day 01

## Slide 1 — Cover

**DAY 01 / 30**
**LinkPage — Link-in-Bio Page**
One page for all your links. Four themes. Almost zero JavaScript.

## Slide 2 — What it is

LinkPage is a personal link-in-bio page. It shows your photo, a short bio, six link
buttons and your social icons. You pick one of four themes and switch between dark and
light mode, and the page remembers your choice.

## Slide 3 — Tech stack

- Astro 5 (static site)
- TypeScript
- Tailwind CSS 4
- CSS variables for themes
- One JSON file for all links

## Slide 4 — Under the hood

The page is static HTML. The only JavaScript is the theme switcher, about 1 KB. Each
theme is just 10 lines of CSS variables, and a tiny script in the `<head>` applies your
saved theme before the first paint, so you never see a flash of the wrong colors.

## Slide 5 — Save

Live demo + code: link in bio 🔗
Save this post for your next portfolio page.
Tomorrow, Day 02: a Pomodoro focus timer that stays accurate even in a background tab ⏱️
