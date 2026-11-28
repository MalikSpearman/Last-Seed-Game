import { T } from './diorama.js';

// Each cue is centered on something in its drawing: a hand, stick, bouquet, or cup.
// Coordinates run from the lower-left of the tightly cropped paper cutout.
const cues = {
  farmer: [.63,.47,.01,.021,6.2], ferryman: [.18,.73,.009,.021,7],
  attendant: [.73,.56,.012,.027,6.8], weaver: [.25,.6,-.016,.031,4.2],
  mechanic: [.81,.62,-.013,.019,5.9], commuter: [.34,.48,.01,.015,7.7],
  painter: [.69,.65,.032,.026,4.7], dishwasher: [.31,.65,.022,.036,3.6],
  shipwright: [.53,.52,.024,.022,4.8], netter: [.42,.54,-.015,.033,5.1],
  sweeper: [.34,.56,.032,.013,4.9], apprentice: [.53,.55,.012,.019,6.8],
  grower: [.65,.49,.02,.021,5.8], cook: [.15,.69,-.025,.054,4.9],
  dockhand: [.24,.65,.018,.029,7], courier: [.62,.8,-.012,-.024,5.2],
  miller: [.82,.46,-.016,.024,6.8], custodian: [.31,.65,.014,.027,7.3],
  drummer: [.18,.83,-.025,-.082,3.1], teahost: [.14,.72,-.025,.038,6.4],
  fishmonger: [.79,.68,.018,.042,5.5], keeper: [.15,.72,-.03,.049,6.2],
  florist: [.8,.67,-.017,.036,7.4], clerk: [.32,.72,.025,-.028,4.4],
};

export function animateResident(D, mesh, role, phase) {
  const [cx,cy,reach,lift,period] = cues[role];
  const {w,h} = mesh.userData;
  const sheet = new T.PlaneGeometry(w,h,12,18);
  sheet.translate(0,h/2,0);
  const vertices = sheet.attributes.position;
  const gesture = vertices.clone(), breathe = vertices.clone();
  for (let i=0; i<vertices.count; i++) {
    const u = vertices.getX(i)/w+.5, v = vertices.getY(i)/h;
    const aboveKnee = Math.min(1,Math.max(0,(v-.28)/.25));
    const hand = aboveKnee*Math.exp(-(((u-cx)/.26)**2 + ((v-cy)/.22)**2));
    const head = Math.max(0,(v-.67)/.33);
    gesture.setXYZ(i,h*(reach*hand+.008*head),h*(lift*hand-.012*head),0);
    breathe.setXYZ(i,h*.006*v*aboveKnee,h*.009*v*aboveKnee,0);
  }
  sheet.morphTargetsRelative = true;
  sheet.morphAttributes.position = [gesture,breathe];
  mesh.geometry.dispose();
  mesh.geometry = sheet;
  mesh.updateMorphTargets();
  mesh.name = 'resident '+role;
  D.updaters.push(time => {
    const beat = (time/period+phase)%1;
    const wave = beat<.42 ? Math.sin(Math.PI*beat/.42)**2 : 0;
    mesh.morphTargetInfluences[0] = wave;
    mesh.morphTargetInfluences[1] = (1+Math.sin(time*1.8+phase*6.28))*.5;
  });
}
