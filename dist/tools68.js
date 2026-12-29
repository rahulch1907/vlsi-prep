'use strict';
// Stable names and alternate wording for tools previously reachable only
// through a second tab or a dialog. No microphone starts from search.
const keywords68={
 home:'dashboard home interview hub',today:'daily practice today daily goal',bank:'questions bank practice questions',
 cards:'flash cards flashcards',code:'coding desk editor compiler',decks:'rule decks rule writing develop debug defend',
 lab:'layout and rules layout edits physical verification',debug:'debugging cases',projects:'projects assignments',
 mock:'mock interview interview sets',companies:'company interviews company mocks',coach:'coach rehearsals',
 defense:'resume defence project claims',voice:'voice practice speaking',simulation:'recruitment interview simulation',
 ready:'interview readiness assessments',memory:'recurring mistakes transfer checks',weakness:'weak areas retry review queue',
 progress:'assessment history analytics progress',plan:'study planner calendar',saved:'bookmarks favorites saved questions',
 notes:'my notes journal',settings:'settings preferences'
};
function hub68(i){hubTab40=i;go('ready')}
function rehearsal68(i){libraryView=false;coachView=i;go('coach')}
function editor68(fn){go('code');fn()}
function backup68(){go('settings');const b=$('#backup67');b?.scrollIntoView({block:'center'});b?.querySelector('button')?.focus({preventScroll:true})}
const destinations68={
 studio100:['Interview studio','panel career role V101 interview practice tools',()=>hub100()],
 panel100:['Virtual panel','PDK engineer hiring manager verification lead',()=>panel100()],
 smart100:['Smart revision','review due missed mistakes',()=>smart100()],
 mistakes100:['Mistake notebook','retry correction review repeated',()=>notebook100()],
 peer100:['Peer interview','partners join pair room',()=>peers100()],
 confidence100:['Confidence check','calibration predict score',()=>confidence100()],
 companies100:['Company readiness','target company estimate',()=>companies100()],
 resume100:['Open local résumé','resume file upload PDF DOCX project claims',()=>resume100()],
 cert100:['Readiness certificate','practice PDF self assessment',()=>certificate100()],
 feedback100:['Report an issue','student feedback report',()=>feedback100()],
 profile100:['My profile & data','name account delete export privacy',()=>profile100()],
 questions85:['My questions','personal add import export CSV JSON question bank',()=>mineView85()],
 responses85:['My answers','saved personal answer library compare reference',()=>shelf85()],
 review85:['Revision queue','review scheduled questions due',()=>shelf85(true)],
 date85:['Interview countdown','company date countdown schedule',()=>goalPage85()],
 archive85:['Interview replay','review past recordings written interview turns',()=>replays85()],
 report85:['Weekly performance','weekly report PDF download summary',()=>weekly85()],
 workspace85:['Workspace sync','offline install PWA synchronization sync laptop mobile devices account',()=>openSync85()],
 specialist75:['Specialist panels','fabrication lithography implant CMP PCell CDF GDSII OASIS internship defense LVS DRC whiteboard comparisons decisions',()=>menu75()],
 extractor75:['Layer mapping extractor mock','python CSV interview project defense internship layer map validation automation',()=>extractor75()],
 recordings:['My recordings','previously saved voice recordings download replay audio files my takes listen back voice library',()=>voice41.library()],
 mic:['Microphone check','test mic microphone device check voice check sound playback permission audio recording',()=>device69()],
 voice:['Voice interview','start voice interview speak record answers audio mock',()=>voicePick41()],
 phrases:['Pronunciation practice','technical english words phrases repeat speaking',()=>repeatPage42()],
 rules:['Rule-deck interviews','rule deck interview rule writing ruledecks SVRF ICV RS PVL spec change develop debug defend',()=>menu56()],
 backup:['Backup & restore','workspace backup and restore from file export data import data local progress download backup undo restore recordings',backup68],
 investigations:['Multi-failure investigations','investigations multi fault debugging cross section',()=>hub68(1)],
 blind:['Blind investigations','debug cases two faults blind case',()=>menu55()],
 release:['Release incidents','production scale debugging job log failures',()=>releaseMenu42()],
 migration:['Deck migrations','porting deck tool migration SVRF ICV RS PVL',()=>hub68(2)],
 rehearsal:['Personal rehearsal','project story personal speaking',()=>hub68(3)],
 pressure:['Pressure rounds','company role case panel timed interview',()=>rehearsal68(4)],
 panel:['Role-tailored panel','company mock company interview difficulty guided standard pressure panel',()=>configure59()],
 lifecycle:['PDK lifecycle','PDK engineering handoff',()=>rehearsal68(1)],
 speech:['Project & English','project and english fluency rehearsal',()=>rehearsal68(3)],
 algorithm:['Algorithm rounds','algorithms python coding interviews',()=>algorithmsMenu42()],
 snippets:['Personal snippets','saved code snippets coding drafts',()=>editor68(showSnippets)],
 insights:['Coding insights','daily challenge coding progress',()=>editor68(()=>practicePanel(0))],
 schedule:['Coding schedule','due coding reviews recall',()=>editor68(()=>practicePanel(1))],
 history:['Solution history','tested code versions restore run history',()=>editor68(()=>practicePanel(2))],
 language:['Readiness by language','coding skills programming languages',()=>editor68(()=>practicePanel(3))],
 week:['Coding week','coding last seven days',()=>editor68(()=>practicePanel(4))],
 progress:['Language progress','programming coding progress',()=>editor68(showProgress)],
 ...Object.fromEntries(interviewStyles.filter(([k])=>k!=='weak').map(([k,title,,,desc])=>['mock-'+k,[title+' · Mock interview',desc,()=>configureMock(k)]]))
};
