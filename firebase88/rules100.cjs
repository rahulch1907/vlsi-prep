// Compile the new branches around the existing per-user workspace rules.
// Use the verified Firebase owner email when publishing. Never place it in dist/.
const fs=require('node:fs');
const file=__dirname+'/database.rules.json';
const doc=JSON.parse(fs.readFileSync(file,'utf8')),rules=doc.rules;
const owner=process.env.VLSI_ADMIN_EMAIL||'owner@example.test';
if(!/^[\w.+-]+@[\w.-]+$/.test(owner))throw Error('Check owner');
const google="auth != null && auth.token.email_verified === true && auth.token.firebase.sign_in_provider === 'google.com'";
const mine=google+" && auth.uid === $uid";
const admin=google+" && auth.token.email === '"+owner+"'";
const erase=mine+' && !newData.exists() && auth.token.auth_time * 1000 >= now - 300000';
const val=rule=>({'.validate':rule}),num=max=>val('newData.isNumber() && newData.val() >= 0 && newData.val() <= '+max+' && newData.val() % 1 === 0');
const str=max=>val('newData.isString() && newData.val().length > 0 && newData.val().length <= '+max);
const only={'.validate':false};
rules.vlsi88.$uid['.write']=erase;
rules.owner100={'.read':admin};
rules.members100={'.read':admin,'.indexOn':['seen'],$uid:{
 '.read':mine,'.write':mine+' && (newData.exists() || auth.token.auth_time * 1000 >= now - 300000)',
 '.validate':"newData.hasChildren(['created','seen','bytes'])",
 created:val('newData.isNumber() && newData.val() > 0 && newData.val() <= now && (!data.exists() || newData.val() === data.val())'),
 seen:val("newData.isNumber() && (newData.val() === now || newData.val() === data.val())"),
 bytes:num(1073741824),$other:only
}};
rules.reports100={'.read':admin,$uid:{
 '.read':mine,'.write':erase,
 $slot:{
  '.write':mine+" && $slot.matches(/^[0-9]$/) && newData.exists() && (!data.exists() || data.child('closed').val() === true) && newData.child('closed').val() === false && newData.child('at').val() === now",
  '.validate':"newData.hasChildren(['at','qid','kind','detail','closed','mode'])",
  at:val('newData.isNumber()'),qid:str(100),kind:num(3),mode:num(3),detail:str(900),
  closed:{'.write':admin+' && newData.isBoolean() && data.exists()','.validate':'newData.isBoolean()'},$other:only
 }
}};
// A single room per host. Only the invite holder may claim a vacant seat.
// Only the two participants see a running room. No names, audio or written answers.
const peer="data.hasChild('seat') && data.child('seat').child(data.child('code').val()).val() === auth.uid";
const live="data.child('created').val() > now - 3600000";
const peerParent=peer.replaceAll('data.','data.parent().');
rules.rooms100={$uid:{
 '.read':google+' && (auth.uid === $uid || ('+live+' && '+peer+'))',
 '.write':mine+" && (!newData.exists() || (newData.child('created').val() === now && !newData.hasChild('seat')) || ("+live+" && newData.child('code').val() === data.child('code').val() && newData.child('created').val() === data.child('created').val() && newData.child('seat').child(data.child('code').val()).val() === data.child('seat').child(data.child('code').val()).val()))",
 '.validate':"newData.hasChildren(['code','created','mode','start','turn','cue','grade','spoken'])",
 created:val('newData.isNumber()'),code:val("newData.isString() && newData.val().matches(/^[a-f0-9]{32}$/)"),
 mode:num(3),start:num(99999),turn:num(3),cue:num(3),grade:num(3),
 spoken:{'.validate':'newData.isBoolean()','.write':google+' && '+live.replaceAll('data.','data.parent().')+' && '+peerParent+' && newData.val() === true'},
 seat:{$code:{
  '.write':google+" && auth.uid !== $uid && $code === data.parent().parent().child('code').val() && ((!data.exists() && newData.val() === auth.uid && data.parent().parent().child('created').val() > now - 3600000) || (!newData.exists() && data.val() === auth.uid))",
  '.validate':"newData.isString() && $code === newData.parent().parent().child('code').val()"
 }},$other:only
}};
process.stdout.write(JSON.stringify(doc,null,2)+'\n');
