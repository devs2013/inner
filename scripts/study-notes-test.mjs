import assert from 'node:assert/strict';import {test} from 'node:test';import {createRequire} from 'node:module';
import {validateFile,makeSourceNotes,splitText,checkUnits,makeRecallRounds,scoreRecall} from '../study-notes-src/core.mjs';import {officeUnits,xmlText} from '../study-notes-src/extract.mjs';
const require=createRequire(import.meta.url),{zipSync,strToU8}=require('../tools/study-notes/node_modules/fflate');
test('file limits and old executable/Office formats are rejected',()=>{for(const name of ['a.js','a.ppt','a.doc','a.html'])assert.throws(()=>validateFile(name,10));assert.throws(()=>validateFile('a.pdf',27000000));validateFile('a.PPTX',10);});
test('source notes preserve original references and quoted facts',()=>{const units=[{ref:'Page 3',title:'Cells',text:'Cells contain DNA. DNA stores genetic information. Cells use energy.'}];const notes=makeSourceNotes(units);assert.equal(notes[0].ref,'Page 3');for(const point of notes[0].bullets)assert.ok(units[0].text.includes(point));assert.ok(splitText('word '.repeat(1000)).every(part=>part.length<=1400));});
test('XML entities cannot trigger expansion and Office text stays literal',()=>{assert.throws(()=>xmlText('<!DOCTYPE a><a/>'));assert.equal(xmlText('<p xmlns:a="x"><a:t>&lt;script&gt;</a:t></p>'),'<script>');});
test('DOCX extraction works and a decompression bomb is rejected',()=>{const doc=xml=>zipSync({'word/document.xml':strToU8(xml)});assert.equal(officeUnits('a.docx',doc('<w:document xmlns:w="w"><w:p><w:t>Cells contain DNA.</w:t></w:p></w:document>'))[0].text,'Cells contain DNA.');assert.throws(()=>officeUnits('a.docx',doc('a'.repeat(3*1024*1024))),/2 MB|safe text/);});
test('empty scans and oversized section counts fail clearly',()=>{assert.throws(()=>checkUnits([{text:''}]),/No selectable/);assert.throws(()=>checkUnits(Array.from({length:101},()=>({text:'text'}))),/100/);});

test('PPTX uses presentation order and includes mapped speaker notes',()=>{const zip=zipSync({'ppt/presentation.xml':strToU8('<p:presentation xmlns:p="p" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><p:sldIdLst><p:sldId id="1" r:id="r2"/><p:sldId id="2" r:id="r1"/></p:sldIdLst></p:presentation>'),'ppt/_rels/presentation.xml.rels':strToU8('<Relationships><Relationship Id="r1" Target="slides/slide1.xml"/><Relationship Id="r2" Target="/ppt/slides/slide2.xml"/></Relationships>'),'ppt/slides/slide1.xml':strToU8('<a:p xmlns:a="a"><a:t>Second slide</a:t></a:p>'),'ppt/slides/slide2.xml':strToU8('<a:p xmlns:a="a"><a:t>First slide</a:t></a:p>'),'ppt/slides/_rels/slide2.xml.rels':strToU8('<Relationships><Relationship Id="n1" Type="x/notesSlide" Target="../notesSlides/notesSlide3.xml"/></Relationships>'),'ppt/notesSlides/notesSlide3.xml':strToU8('<a:p xmlns:a="a"><a:t>Teacher notes</a:t></a:p>')});const units=officeUnits('a.pptx',zip);assert.equal(units[0].title,'First slide');assert.match(units[0].text,/Teacher notes/);assert.equal(units[1].title,'Second slide');});
test('Recall Run scores source terms by their frequency and rejects guesses outside the section',()=>{
  const rounds=makeRecallRounds([
    {ref:'Slide 1',title:'Plants',text:'Chlorophyll uses sunlight. Sunlight and water support photosynthesis. Water, water.'},
    {ref:'Slide 2',title:'Cells',text:'Mitochondria supply energy while ribosomes make proteins.'},
  ]);
  assert.equal(rounds.length,2);
  assert.equal(rounds[0].ref,'Slide 1');
  assert.equal(scoreRecall(rounds[0],' Chlorophyll! ').points,30);
  assert.equal(scoreRecall(rounds[0],'sunlight').points,20);
  assert.equal(scoreRecall(rounds[0],'water').points,10);
  assert.equal(scoreRecall(rounds[0],'mitochondria').points,0);
  assert.equal(makeRecallRounds([{ref:'Page 1',title:'Empty',text:'and the it'}]).length,0);
});
