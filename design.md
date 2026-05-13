# LinguaXP Design System

## Vibe
Colorful & playful — inspired by Duolingo but more vibrant. Rounded everything, bouncy feedback, joyful interactions. Feels like a game, not a classroom.

## Color Palette
```css
--color-bg: #0f1117          /* deep dark background */
--color-surface: #1a1d2e     /* card surface */
--color-surface2: #252840    /* elevated surface */
--color-border: #2e3154      /* subtle border */

/* Accent rainbow — each language gets one */
--color-primary: #6C63FF     /* indigo/violet — primary actions */
--color-green: #4ADE80       /* correct / success */
--color-red: #F87171         /* incorrect / error */
--color-yellow: #FBBF24      /* streak / XP */
--color-orange: #FB923C      /* fire / hot streak */
--color-pink: #F472B6        /* badges */
--color-cyan: #22D3EE        /* info / audio */
--color-teal: #2DD4BF        /* secondary */

/* Language accent colors */
--hindi: #FF6B6B
--tamil: #FF9F43
--telugu: #FFC312
--kannada: #A3CB38
--bengali: #12CBC4
--malayalam: #1289A7
--marathi: #C4E538
--gujarati: #FDA7DF
--punjabi: #ED4C67
--sanskrit: #9980FA
```

## Typography
- **Display:** Nunito (700, 800, 900) — headings, XP numbers, score
- **Body:** Nunito (400, 600) — all body text, labels
- Import: `@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap')`

## Spacing
- Base unit: 4px
- Rounded corners: `rounded-2xl` (16px) for cards, `rounded-full` for pills/badges
- Generous padding: cards get `p-6`, buttons get `px-6 py-3`

## Component Patterns
- Cards: dark surface + subtle glow border on hover
- Buttons: gradient backgrounds, scale on hover/press, shadow-glow
- XP Bar: gradient fill (violet → cyan), animated width transition
- Streak: orange fire gradient, pulse animation when active
- Flashcard: 3D CSS perspective flip, bright gradient face
- Correct: green flash + scale bounce
- Incorrect: red shake animation

## Motion
- Card flip: `transform-style: preserve-3d`, 600ms ease
- XP gain: number counter animation
- Page transitions: fade + slide up
- Confetti on perfect session
- Micro-bounce on button press

## Language Emoji Flags
- Hindi: 🇮🇳
- Tamil: 🌿
- Telugu: ⭐
- Kannada: 🌺
- Bengali: 🐯
- Malayalam: 🌴
- Marathi: 🪔
- Gujarati: 🦚
- Punjabi: 🌾
- Sanskrit: 📿
