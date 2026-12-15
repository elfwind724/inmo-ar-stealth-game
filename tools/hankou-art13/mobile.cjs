// Optional compact production texture set. Draw from original paths, preserving lettering and bleed.
const fs=require('node:fs');
process.chdir(__dirname);
fs.mkdirSync('mobile',{recursive:true});
const code=fs.readFileSync('draw.cjs','utf8')
 .replace(/fs.writeFileSync\(name\+'\.svg',src\);/,'')
 .replace(".webp({quality:88,smartSubsample:true}).toFile(name+'.webp')", ".resize(name==='sign'?1536:352).webp({quality:76,smartSubsample:true}).toFile('mobile/'+name+'.webp')")
 .split("await sharp({create:{width:1120")[0]+"})()";
require('node:vm').runInNewContext(code,{require,process,__dirname,Buffer});
