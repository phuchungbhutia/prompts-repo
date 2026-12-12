const fs=require('fs'); const path=require('path'); const {execSync}=require('child_process');
const root=path.resolve(__dirname,'..'); const errors=[];
function must(p){ if(!fs.existsSync(path.join(root,p))) errors.push('missing '+p); }
['LICENSE','README.md','troubleshoot.md','prompts.json','package-lock.json','generate-prompts-json.js','scripts/update_index.py','.github/workflows/generate-prompts.yml','.github/workflows/lint.yml'].forEach(must);
const prompts=JSON.parse(fs.readFileSync(path.join(root,'prompts.json'),'utf-8'));
if(!Array.isArray(prompts)||prompts.length<100) errors.push('prompts.json should be an array with >=100 entries, got '+(prompts&&prompts.length));
for(const e of prompts||[]){
  for(const k of ['title','category','description','file']){ if(!e[k]) errors.push(`prompts.json entry missing ${k}: ${JSON.stringify(e).slice(0,80)}`); }
  if(e.file && !fs.existsSync(path.join(root,e.file))) errors.push('prompts.json file missing on disk: '+e.file);
  if(e.file && e.file.endsWith('template.md')) errors.push('template.md must not be indexed as a prompt');
}
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf-8'));
if(pkg.license!=='MIT') errors.push('package.json license should be MIT to match LICENSE, got '+pkg.license);
if(!pkg.description||pkg.description.includes('img.shields.io')) errors.push('package.json description is placeholder/badge markdown');
if(pkg.dependencies && pkg.dependencies.express) errors.push('unused express dependency still present');
const gi=fs.existsSync(path.join(root,'.gitignore'))?fs.readFileSync(path.join(root,'.gitignore'),'utf-8'):'';
if(/^package-lock\.json$/m.test(gi)) errors.push('.gitignore ignores package-lock.json (lockfile must be committed)');
try{ const tracked=execSync('git ls-files .venv',{cwd:root,encoding:'utf-8'}).trim(); if(tracked) errors.push('.venv is tracked in git ('+tracked.split('\n').length+' files)'); }catch(e){}
if(errors.length){ console.log('FAIL'); errors.forEach(e=>console.log(' - '+e)); process.exit(1); }
console.log(`OK: prompts-repo contract check passed (${prompts.length} prompts)`);
