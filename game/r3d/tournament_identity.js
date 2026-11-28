import {T} from './diorama.js';
import {sky} from './kit.js';

// Warm, directional afternoon sun for the public plaza and the competition floor.
export function tournamentDaylight(D){
  D.scene.background=new T.Color(0xf1d4ae);
  D.scene.fog=new T.Fog(0xe2cab7,38,155);
  D.moonlight({color:0xffe0ac,intensity:2.15,dir:[-.72,.94,.54],ambient:0xbebcc7,ambientI:1.58,sky:0xd7e5f4,ground:0xa38572});
  sky(D,[[0,'#729cb4'],[.45,'#c5dce1'],[.8,'#f6d8aa'],[1,'#efbf95']],{stars:0});
}

export const bracketEmblem = (g, cx, cy) => { g.strokeStyle = '#f0c766'; g.lineWidth = 9; g.lineCap = 'square';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 70, cy - 70); g.lineTo(cx + s * 40, cy - 70); g.lineTo(cx + s * 40, cy - 20); g.lineTo(cx + s * 70, cy - 20); g.moveTo(cx + s * 40, cy - 45); g.lineTo(cx + s * 10, cy - 45); g.lineTo(cx + s * 10, cy + 10); g.stroke(); }
  g.beginPath(); g.moveTo(cx - 10, cy + 10); g.lineTo(cx + 10, cy + 10); g.moveTo(cx, cy + 10); g.lineTo(cx, cy + 40); g.stroke();
  g.fillStyle = '#f0a040'; g.beginPath(); g.moveTo(cx - 60, cy + 120); g.quadraticCurveTo(cx - 40, cy + 60, cx, cy + 50); g.quadraticCurveTo(cx + 40, cy + 60, cx + 60, cy + 120); g.quadraticCurveTo(cx, cy + 90, cx - 60, cy + 120); g.fill(); };
