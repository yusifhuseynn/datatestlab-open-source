import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectQuestions} from '../src/questions.js';
for (const subject of ['excel','sql','powerbi','python']) test(subject,()=>{
 const qs=selectQuestions(subject); assert.equal(qs.length,20); assert.equal(qs.filter(q=>q.type==='mcq').length,15); assert.equal(qs.filter(q=>q.type==='fill').length,5); assert.equal(new Set(qs.map(q=>q.id)).size,20); qs.forEach((q,i)=>{assert.equal(q.num,i+1); if(q.type==='mcq')assert.ok(q.options.includes(q.answer));});
});
test('unknown subject',()=>assert.deepEqual(selectQuestions('invalid'),[]));
