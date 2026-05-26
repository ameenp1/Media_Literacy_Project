// aggregate_results.js
// Run with: node aggregate_results.js
// Place all results_*.json files in a folder called "results" next to this script

const fs = require('fs');
const path = require('path');

const RESULTS_DIR = path.join(__dirname, 'results');

if (!fs.existsSync(RESULTS_DIR)) {
  console.log('No "results" folder found. Create a folder called "results" and place your JSON files there.');
  process.exit(1);
}

const files = fs.readdirSync(RESULTS_DIR).filter(f => f.endsWith('.json'));

if (files.length === 0) {
  console.log('No JSON files found in the results folder.');
  process.exit(1);
}

console.log(`Found ${files.length} participant file(s).\n`);

// ---- CSV EXPORT: one row per headline per participant ----
const csvRows = [];
csvRows.push([
  'participantId',
  'selfRatedAbility',
  'formalTraining',
  'headlineId',
  'headline',
  'category',
  'truthValue',
  'topic',
  'priorBeliefScore',
  'beliefAlignment',
  'accuracyRating',
  'binaryJudgment',
  'isCorrect',
  'reasoning',
  'timeSpentSec',
  'presentationOrder'
].join(','));

const allSummaries = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(RESULTS_DIR, file), 'utf-8');
  const data = JSON.parse(raw);

  allSummaries.push({
    id: data.participantId,
    ...data.summary,
    selfRated: data.priorBeliefs.selfrated,
    training: data.priorBeliefs.training
  });

  for (const r of data.headlineResults) {
    csvRows.push([
      `"${data.participantId}"`,
      data.priorBeliefs.selfrated,
      `"${data.priorBeliefs.training}"`,
      `"${r.headlineId}"`,
      `"${r.headline.replace(/"/g, '""')}"`,
      `"${r.category}"`,
      `"${r.truthValue}"`,
      `"${r.topic || ''}"`,
      r.priorBeliefScore || '',
      `"${r.beliefAlignment || ''}"`,
      r.accuracyRating,
      `"${r.binaryJudgment}"`,
      r.isCorrect,
      `"${r.reasoning.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      r.timeSpentSec,
      r.presentationOrder
    ].join(','));
  }
}

// Write CSV
const csvPath = path.join(__dirname, 'all_results.csv');
fs.writeFileSync(csvPath, csvRows.join('\n'));
console.log(`CSV exported to: ${csvPath}`);

// ---- AGGREGATE SUMMARY ----
console.log('\n========================================');
console.log('AGGREGATE SUMMARY ACROSS ALL PARTICIPANTS');
console.log('========================================\n');

const avg = (arr) => {
  const nums = arr.filter(x => typeof x === 'number');
  if (nums.length === 0) return 'N/A';
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length * 10) / 10;
};

console.log(`Participants: ${allSummaries.length}`);
console.log('');
console.log('--- ACCURACY ---');
console.log(`Overall accuracy:           ${avg(allSummaries.map(s => s.overallAccuracy))}%`);
console.log(`Neutral headline accuracy:  ${avg(allSummaries.map(s => s.neutralAccuracy))}%`);
console.log(`Political headline accuracy:${avg(allSummaries.map(s => s.politicalAccuracy))}%`);
console.log(`True headline accuracy:     ${avg(allSummaries.map(s => s.trueHeadlineAccuracy))}%`);
console.log(`False headline accuracy:    ${avg(allSummaries.map(s => s.falseHeadlineAccuracy))}%`);

const consistentNums = allSummaries.map(s => s.consistentAccuracy).filter(x => typeof x === 'number');
const inconsistentNums = allSummaries.map(s => s.inconsistentAccuracy).filter(x => typeof x === 'number');
if (consistentNums.length > 0) {
  console.log(`Belief-consistent accuracy: ${avg(consistentNums)}%`);
}
if (inconsistentNums.length > 0) {
  console.log(`Belief-inconsistent accuracy:${avg(inconsistentNums)}%`);
}

console.log('');
console.log('--- TIME SPENT ---');
console.log(`Avg time on neutral:        ${avg(allSummaries.map(s => s.avgTimeNeutralSec))}s`);
console.log(`Avg time on political:      ${avg(allSummaries.map(s => s.avgTimePoliticalSec))}s`);

const conTimeNums = allSummaries.map(s => s.avgTimeConsistentSec).filter(x => typeof x === 'number');
const inconTimeNums = allSummaries.map(s => s.avgTimeInconsistentSec).filter(x => typeof x === 'number');
if (conTimeNums.length > 0) {
  console.log(`Avg time on consistent:     ${avg(conTimeNums)}s`);
}
if (inconTimeNums.length > 0) {
  console.log(`Avg time on inconsistent:   ${avg(inconTimeNums)}s`);
}

console.log('');
console.log('--- KEY COMPARISONS FOR YOUR PAPER ---');
const neutralAvg = avg(allSummaries.map(s => s.neutralAccuracy));
const politicalAvg = avg(allSummaries.map(s => s.politicalAccuracy));
if (typeof neutralAvg === 'number' && typeof politicalAvg === 'number') {
  const diff = Math.round((neutralAvg - politicalAvg) * 10) / 10;
  console.log(`Neutral vs Political gap:   ${diff > 0 ? '+' : ''}${diff} percentage points`);
  if (diff > 5) {
    console.log('  → Supports Taber & Lodge: performance degrades on political content');
  } else if (diff < -5) {
    console.log('  → Unexpected: participants performed better on political content');
  } else {
    console.log('  → Minimal difference between content types');
  }
}

const trueAvg = avg(allSummaries.map(s => s.trueHeadlineAccuracy));
const falseAvg = avg(allSummaries.map(s => s.falseHeadlineAccuracy));
if (typeof trueAvg === 'number' && typeof falseAvg === 'number') {
  const diff = Math.round((falseAvg - trueAvg) * 10) / 10;
  console.log(`False vs True accuracy gap: ${diff > 0 ? '+' : ''}${diff} percentage points`);
  if (diff > 5) {
    console.log('  → Supports Droog: participants better at rejecting false than accepting true (skepticism pattern)');
  } else if (diff < -5) {
    console.log('  → Participants better at accepting true than rejecting false');
  } else {
    console.log('  → Balanced discernment between true and false');
  }
}

console.log('\n--- SELF-RATED ABILITY vs PERFORMANCE ---');
for (const s of allSummaries) {
  console.log(`${s.id}: self-rated ${s.selfRated}/5, actual ${s.overallAccuracy}% correct, training: ${s.training}`);
}

console.log('\nDone. Full data available in all_results.csv');
