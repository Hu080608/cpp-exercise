const jscpp=require('JSCPP');
const code='#include <iostream>\nusing namespace std;\nint main(){int a,b; cin>>a>>b; cout<<a+b<<endl; return 0;}';
try{
let out=''; let err=''; let stdin='17 25\n';
const r=jscpp.run(code,stdin,{stdio:{write:s=>out+=s},debug:false});
console.log('result:',JSON.stringify(r));
console.log('out:',JSON.stringify(out));
}catch(e){console.log('ERR',e.message,e.stack&&e.stack.split('\n').slice(0,6).join('\n'))}
