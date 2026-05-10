# Statfolio

Statfolio serves public, README-safe stat cards as SVG images. The first card is a LeetCode consecutive submission streak card.

## LeetCode Streak Card

Use the public endpoint as an image URL in a README:

```md
![LeetCode streak](https://your-statfolio-domain.vercel.app/api/leetcode/streak?username=cyrus-krispin&theme=dark)
```

Local development example:

```md
![LeetCode streak](http://localhost:3000/api/leetcode/streak?username=cyrus-krispin&theme=dark)
```

Open the builder at `/` to preview the card and copy the Markdown snippet.

## API

```txt
GET /api/leetcode/streak?username=cyrus-krispin&theme=dark
```

Query parameters:

| Name | Required | Values | Default | Description |
| --- | --- | --- | --- | --- |
| `username` | Yes | LeetCode username | none | The public LeetCode profile to read. |
| `theme` | No | `dark`, `light` | `dark` | Card color theme. |
| `hide_border` | No | `true`, `false` | `false` | Hides the outer SVG border. |

The endpoint always returns `image/svg+xml`. Error states, such as a missing username or unavailable LeetCode response, are rendered as SVG cards so README embeds remain readable.

## Streak Definition

The streak is the number of consecutive calendar days with at least one LeetCode submission, counting backward from today. If today has no submission, the streak is `0`.

Statfolio uses LeetCode's public GraphQL calendar data and does not require user auth, cookies, or stored credentials.

## Development

Install dependencies:

```sh
npm install
```

Start the app:

```sh
npm run dev
```

Run checks:

```sh
npm test
npm run lint
npm run build
```
