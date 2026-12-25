import { runEvaluation, scenarioList } from '../src/eval/run.ts';
const results = runEvaluation();
console.log(JSON.stringify({
  type: 'synthetic_ablation', scenarioCount: scenarioList.length,
  targetScenarioCount: 40, complete: scenarioList.length === 40, results
}, null, 2));
if (results.some(r => !r.match)) process.exitCode = 1;
