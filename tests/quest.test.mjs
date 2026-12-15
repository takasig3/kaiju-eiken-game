import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game, deckPosition } from '../quest/game.js';
import { Learning } from '../quest/learning.js';
import { questionBank } from '../quest/questions.js';
import { characters, startingCharacter } from '../quest/levels.js';
import { quadrupedAnimations, quadrupedFrame } from '../quest/quadrupeds.js';

const blank = () => ({ cleared: 0, learning: 0, records: {}, review: {} });
const game = new Game(blank(), { play() {} });
const base = { level: 0, speed: 'normal', course: 'e5', character: 0, style: 0, ghost: true };
const params = { left: false, right: false, dash: false, jump: false, jumpPressed: false };
function step(g, input = {}) { g.tick({ ...params, ...input }, 1/120); }
function advance(g, count, input = {}) { for (let i=0;i<count;i++) step(g,input); }

test('the three quadrupeds are starters with distinct stride, aerial and landing poses', () => {
  assert.equal(game.settings.character, startingCharacter);
  const starters = characters.filter(character => character.animation);
  assert.deepEqual(starters.map(character => character.animation), ['raibolton', 'flarekitten', 'aquafin']);
  assert.equal(characters.find(character => character.name === '深淵の魔導王').unlockAt, 3);
  for (const character of starters) {
    assert.equal(character.unlockAt, 0);
    const animation = quadrupedAnimations[character.animation];
    const frame = pose => quadrupedFrame(animation, pose);
    const stride = [0, 17, 34, 51].map(gait => frame({ running: true, grounded: true, gait }));
    const frames = new Set([
      ...stride, frame({}),
      frame({ grounded: false, launch: .2, vy: -400 }),
      frame({ grounded: false, vy: 95 }),
      frame({ grounded: true, land: .12 })
    ]);
    assert.equal(frames.size, 8);
    assert.equal(frame({ running: true, grounded: true, gait: 68 }), stride[0]);
    for (const [x, y, w, h, ax, ay] of frames) {
      assert.ok(x >= 0 && y >= 0 && x + w <= 768 && y + h <= 512);
      assert.ok(ax >= x && ax <= x + w && ay >= y && ay <= y + h);
    }
  }
});

test('learning, gates, physics and unlocks', () => {
  let total = 0;
  for (const [course, rows] of Object.entries(questionBank)) {
    total += rows.length;
    const learn = new Learning(course);
    for (let i = 0; i < 8; i++) {
      const q = learn.next();
      assert.equal(q.options.length,2);
      assert.equal(learn.answer(q, q.options.indexOf(q.item[2])).correct,true);
    }
  }
  assert.equal(total, 963);
  const review = new Learning('k');
  const wrong = review.next();
  review.answer(wrong, 1 - wrong.options.indexOf(wrong.item[2]));
  for (let i=0;i<2;i++) assert.notEqual(review.next().item, wrong.item);
  assert.equal(review.next().item, wrong.item);

  game.start(base);
  const x = game.player.x;
  advance(game, 100);
  assert.equal(game.player.x,x);
  advance(game, 40, {right:true});
  assert.ok(game.player.x > x+45);
  advance(game, 50, {left:true});
  assert.ok(game.player.x < x+40);
  step(game,{jumpPressed:true,jump:true});
  advance(game,20,{jump:true});
  step(game,{jumpPressed:true,jump:true});
  assert.equal(game.player.jumps,2);
  assert.ok(game.player.vy < -350);
  advance(game,100);
  assert.equal(game.player.grounded,true);

  game.player.x = game.level.gaps[0][0]-1;
  game.player.vx = 160;
  advance(game,6,{right:true});
  assert.ok(!game.player.grounded && game.player.grace > 0);
  step(game,{right:true,jump:true,jumpPressed:true});
  assert.equal(game.player.jumps,1);

  game.start(base);
  game.player.x = 574;
  advance(game,80);
  assert.equal(game.fails,1);
  assert.equal(game.player.x,106);
  game.player.safety = 0;
  const first = game.enemies[0];
  first.roam = 0;
  game.player.x = first.home;
  game.player.y = 262;
  game.player.vy = 190;
  step(game);
  assert.equal(first.alive,false);
  assert.ok(game.player.vy<0 && game.combo>=1);
  game.player.x = game.level.springs[0];
  game.player.y = 300;
  game.player.vy = 0;
  step(game);
  assert.ok(game.player.vy<-590);

  game.start({...base,level:1});
  const lift=game.decks.find(x=>x.kind==='move');
  const position=deckPosition(lift,0);
  game.player.x=position.x+40;
  game.player.y=position.y;
  game.player.support=lift;
  advance(game,30);
  assert.equal(game.player.support,lift);
  assert.notEqual(game.player.x,position.x+40);
  const brittle=game.decks.find(x=>x.kind==='crumble');
  game.player.x=brittle.x+36;
  game.player.y=brittle.y;
  game.player.support=brittle;
  advance(game,1);
  assert.notEqual(brittle.crumble,null);
  advance(game,56);
  assert.notEqual(game.player.support,brittle);
  const cannon=game.level.cannons[0];
  game.player.x=cannon.x-2;
  game.player.y=300;
  game.player.vx=180;
  game.player.vy=0;
  game.player.support=null;
  advance(game,5,{right:true});
  assert.ok(game.player.flight);
  advance(game,160,{right:true});
  assert.ok(game.player.x >= cannon.to && game.player.flight===null);

  game.start({...base,level:2});
  game.player.x=1859;
  game.player.vx=180;
  step(game,{right:true});
  assert.equal(game.player.x,2460);
  game.player.x=4360;
  game.player.y=300;
  step(game);
  assert.ok(game.switchOn);
  assert.ok(game.available(game.decks.find(x=>x.kind==='secret')));

  game.start({...base,level:2});
  const gate=game.gates[0];
  game.player.x=gate.x-40;
  game.study({x:game.player.x});
  const right=gate.question.options.indexOf(gate.question.item[2]);
  game.player.y=right===0?220:300;
  game.player.x=gate.x+1;
  game.study({x:gate.x-1});
  assert.equal(game.mode,'play');
  assert.ok(game.player.boost>0 && game.learning.correct===1);
  const gate2=game.gates[1];
  game.player.x=gate2.x-30;
  game.study({x:game.player.x});
  game.player.y=gate2.question.options.indexOf(gate2.question.item[2])===0?300:220;
  game.player.x=gate2.x+1;
  game.study({x:gate2.x-1});
  assert.equal(game.mode,'play');
  assert.equal(game.learning.review.length,1);

  for (let i=0;i<3;i++) {
    game.start({...base,level:i,character:i});
    const boss=game.boss;
    while (boss.health) {
      game.player.x=boss.x;
      game.player.y=222;
      game.player.vy=300;
      boss.invincible=0;
      step(game);
    }
    game.player.x=game.level.length-77;
    game.player.y=300;
    game.time=38+i;
    game.coins=19;
    game.relic=true;
    step(game);
    assert.equal(game.mode,'result');
    assert.equal(game.lastResult.stars,3);
    assert.equal(game.progress.cleared,i+1);
    assert.ok(game.progress.records[i+':normal'].scores.length);
  }
  game.start({...base,level:2,character:3,speed:'challenge',course:'wh'});
  assert.equal(game.settings.character,3);
  assert.equal(game.tuning.checkpoints,false);
  assert.equal(game.learning.course,'wh');
});

test('all three courses can be cleared in the target time without skipping obstacles', () => {
  const systemRandom = Math.random;
  let seed = 20261215;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  try {
    const g=new Game({cleared:0,learning:0,records:{},review:{}},{play(){}});
    const settings={level:0,course:'e5',speed:'normal',character:0,style:0,ghost:false};
    const input={left:false,right:true,jump:true,jumpPressed:false,dash:false};
    for(let index=0;index<3;index++){
      g.start({...settings,level:index});
      let cannon=false, warped=false;
      for(let i=0;i<120*145 && g.mode==='play';i++){
        const p=g.player;
        const before=p.x;
        const around=g.level.gaps.find(([l,r])=>p.x>=l-105&&p.x<=r+10);
        const boss=g.boss;
        const bossNear=boss.health && p.x>boss.x-213;
        input.jumpPressed=false;
        input.dash=false;
        input.left=false;
        input.right=true;
        const cannonHere=g.level.cannons?.some(c=>p.x>c.x-125&&p.x<c.x);
        if(bossNear){
          const diff=boss.x-p.x;
          input.right=diff>8;
          input.left=diff< -8;
          if (p.grounded && p.safety<.56 && Math.abs(diff)<88) input.jumpPressed=true;
          else if(!p.grounded && p.y>223 && p.vy>0 && p.jumps===1 && Math.abs(diff)<70) input.jumpPressed=true;
        } else if(!cannonHere) {
          const enemy=g.enemies.find(e=>e.alive&&e.x>p.x-26&&e.x<p.x+93);
          const [edge,end]=around??[Infinity,-Infinity];
          const wide=end-edge>130;
          input.dash=wide&&p.x>edge-65&&p.x<end+5;
          if(p.grounded || p.grace>0) {
            if((p.x>edge-(wide?33:41)&&p.x<end) || (enemy && p.y>260 && enemy.x-p.x<78)) input.jumpPressed=true;
          } else if(p.jumps===1 && p.vy>70 && p.y>229 &&
             ((p.x>=edge-3 && p.x<end+15) || (enemy && enemy.x-p.x<42))) input.jumpPressed=true;
        }
        if (cannonHere && !p.grounded && !p.flight) input.right=false;
        if (p.flight) cannon=true;
        g.tick(input,1/120);
        if (g.player.x-before>260 && !p.flight) warped=true;
      }
      assert.equal(g.mode,'result', g.level.name);
      assert.ok(g.time >= 30 && g.time <= 90, g.level.name + ': ' + g.time + '秒');
      if(index===1) assert.ok(cannon);
      if(index===2) assert.ok(warped);
    }
  } finally {
    Math.random = systemRandom;
  }
});
