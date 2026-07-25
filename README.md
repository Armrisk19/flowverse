# FLOWVERSE Prototype

A zero-upfront-cost, mobile-first social creator platform prototype.

## Included
- Personalized social feed demo
- Creator profiles and follow state
- Open-verse/remix challenge flows
- Browser microphone recording with MediaRecorder
- ClipForge visualizer prototype
- FLOW Points, streaks, missions and leaderboards
- Discover, circles, messages and creator tools
- Mobile sharing and installable PWA support
- Local persistence via localStorage
- Safety/reporting and reward-integrity UX

## Run locally
Use any static server. For example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

Microphone recording and service workers require localhost or HTTPS.

## Deploy free
Upload this folder to a GitHub repository and import it into Vercel as a static project, or drag the folder into another static host.

## Production upgrade path
1. Add Supabase Auth, Postgres, Storage, Realtime and Row Level Security.
2. Replace demo data/localStorage with database tables.
3. Add media moderation, upload limits, copyright reporting and admin review.
4. Add server-side clip rendering only after browser rendering proves demand.
5. Add optional Onyx wallet connection and separately defined sponsored XCN reward pools.

## Suggested data model
Profiles, follows, posts, media_assets, reactions, comments, circles, circle_members, challenges, challenge_entries, votes, point_ledger, reward_campaigns, messages, notifications, reports, blocks, creator_analytics.


## Cosmic FV refresh

- Animated FV identity in the header, hero portal and profile
- Brown/cream creator-universe background with gold and white star fields
- Brighter central content lane with darker brown side depth
- Larger touch targets, stronger active navigation and clearer hierarchy
- Motion-reduction and keyboard-focus accessibility support
