# Media Literacy Experiment

## Quick Start

1. Open VS Code
2. Open this folder
3. Install the "Live Server" extension if you don't have it (search "Live Server" by Ritwick Dey)
4. Right-click `index.html` → "Open with Live Server"
5. The experiment opens in your browser

If you don't have Live Server, you can also just double-click `index.html` to open it directly in a browser. Everything runs locally — no internet needed.

## Running the Experiment

1. Assign each participant an ID (P01, P02, P03, etc.)
2. Have the participant enter their ID on the welcome screen
3. They complete: prior beliefs survey → 8 headline evaluations → reflection questions
4. On completion, a JSON file automatically downloads with their results
5. Click "Start New Participant" to reset for the next person

## Collecting Results

1. Create a folder called `results` in this directory
2. Move all downloaded `results_P01_*.json` files into the `results` folder
3. Open a terminal in this directory
4. Run: `node aggregate_results.js`
5. This outputs:
   - `all_results.csv` — every headline response from every participant, one row per response
   - A printed summary with key comparisons for your paper

## What the App Measures

**Quantitative (automatic):**
- Accuracy on neutral vs. political headlines
- Accuracy on true vs. false headlines
- Accuracy on belief-consistent vs. belief-inconsistent headlines
- Time spent per headline (hidden timer — participants don't see it)
- Self-rated ability vs. actual performance

**Qualitative (from text responses):**
- Reasoning explanations for each headline judgment
- Reflection answers about bias awareness and strategy

## Customizing Headlines

Open `index.html` and find the `HEADLINES` array near the top of the `<script>` section. Each headline has:

- `id` — unique identifier (keep short: N1, N2, P1, P2, etc.)
- `category` — "neutral" or "political"
- `truthValue` — "true" or "false" (the actual ground truth)
- `topic` — which prior belief question it maps to (null for neutral, "belief1"/"belief2"/"belief3"/"belief4" for political)
- `alignsWith` — "high" means a TRUE headline supports a high agreement score on the belief question; "low" means it supports a low score
- `headline` — the headline text
- `excerpt` — 2-3 sentence preview

## Connecting Results to Your Sources

| Comparison | What it tests | Source |
|---|---|---|
| Neutral vs. political accuracy | Does content type degrade performance? | Taber & Lodge (2006) |
| True vs. false accuracy | Skepticism vs. discernment | Droog et al. (2025) |
| Belief-consistent vs. inconsistent | Motivated reasoning | Taber & Lodge (2006) |
| Time on consistent vs. inconsistent | Disconfirmation bias (more time = counterarguing) | Taber & Lodge (2006) |
| Self-rated ability vs. actual score | Perceived vs. demonstrated competence | McGrew et al. (2022) |
| Reasoning explanations | Logic-based vs. affect-based processing | Austin et al. (2024) MIP model |

## File Structure

```
experiment/
├── index.html              ← The experiment app (open this)
├── aggregate_results.js    ← Run after collecting all results
├── README.md               ← This file
└── results/                ← Create this folder, put JSON files here
    ├── results_P01_*.json
    ├── results_P02_*.json
    └── ...
```
