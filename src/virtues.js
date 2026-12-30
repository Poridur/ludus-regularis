// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later
// Die Erläuterungen (note) und Gesprächsfragen (q) stehen zusätzlich unter CC BY-SA 4.0.

// Die 56 Tugenden des Ludus regularis (Wibold von Cambrai, Bischof wohl 971/972) in der Reihenfolge seiner Tafel.
// Würfe und Schreibungen nach den Gesta episcoporum Cameracensium I 89 (MGH SS 7, S. 433-437; Colvener 1615: I 88),
// z. B. Karitas, Iustitia, Perseverancia, Contricio. Punkte = Augensumme der drei Würfel.

export const VIRTUES = [
  ['Karitas', [1, 1, 1], 'Liebe', 'Die größte der drei göttlichen Tugenden (1 Kor 13,13). Nach Wibold „zweifach“: Sie zählt für zwei, wenn es nötig ist.'],
  ['Fides', [1, 1, 2], 'Glaube', 'Vertrauen auf Gott und sein Wort.'],
  ['Spes', [1, 1, 3], 'Hoffnung', 'Ausschau halten nach dem, was Gott verheißen hat.'],
  ['Iustitia', [1, 1, 4], 'Gerechtigkeit', 'Jedem geben, was ihm zusteht.'],
  ['Prudentia', [1, 1, 5], 'Klugheit', 'Den rechten Weg zum guten Ziel erkennen.'],
  ['Temperantia', [1, 1, 6], 'Mäßigung', 'Maß halten in Genuss und Begehren.'],
  ['Fortitudo', [1, 2, 2], 'Tapferkeit', 'Standhaft im Guten, auch gegen die Furcht.'],
  ['Pax', [1, 2, 3], 'Friede', 'Eintracht mit Gott und den Menschen.'],
  ['Castitas', [1, 2, 4], 'Keuschheit', 'Ein reines Herz und ein geordnetes Begehren.'],
  ['Misericordia', [1, 2, 5], 'Barmherzigkeit', 'Fremde Not zu Herzen nehmen und helfen.'],
  ['Obedientia', [1, 2, 6], 'Gehorsam', 'Hören und folgen, wie die Regel es lehrt.'],
  ['Timor', [1, 3, 3], 'Gottesfurcht', 'Ehrfürchtige Scheu, der Anfang der Weisheit (Spr 9,10).'],
  ['Providentia', [1, 3, 4], 'Voraussicht', 'Vorausschauen und rechtzeitig sorgen.'],
  ['Discretio', [1, 3, 5], 'Unterscheidung', 'Das rechte Maß finden, nach Benedikt die Mutter der Tugenden.'],
  ['Perseverancia', [1, 3, 6], 'Beharrlichkeit', 'Im Guten bleiben bis zum Ende.'],
  ['Bonitas', [1, 4, 4], 'Güte', 'Gutsein, das sich im Tun zeigt.'],
  ['Modestia', [1, 4, 5], 'Bescheidenheit', 'Maß in Auftreten, Rede und Anspruch.'],
  ['Longanimitas', [1, 4, 6], 'Langmut', 'Lange warten können, ohne zu verbittern.'],
  ['Mansuetudo', [1, 5, 5], 'Sanftmut', 'Stark sein, ohne hart zu werden.'],
  ['Benignitas', [1, 5, 6], 'Freundlichkeit', 'Wohlwollen, das anderen gut tut.'],
  ['Sapientia', [1, 6, 6], 'Weisheit', 'Die Dinge im Licht Gottes schmecken und ordnen.'],
  ['Compunctio', [2, 2, 2], 'Herzensreue', 'Vom Wort ins Herz getroffen werden.'],
  ['Gaudium', [2, 2, 3], 'Freude', 'Freude, die aus Gott kommt.'],
  ['Sobrietas', [2, 2, 4], 'Nüchternheit', 'Klarer Kopf, wacher Geist.'],
  ['Delectatio', [2, 2, 5], 'Freude am Guten', 'Lust an Gottes Wort und am guten Werk.'],
  ['Suavitas', [2, 2, 6], 'Liebenswürdigkeit', 'Eine Art, die anderen das Leben leicht macht.'],
  ['Astutia', [2, 3, 3], 'Scharfsinn', 'Wache Klugheit, die List durchschaut.'],
  ['Simplicitas', [2, 3, 4], 'Lauterkeit', 'Ohne Falsch, ungeteilten Herzens.'],
  ['Hospitalitas', [2, 3, 5], 'Gastfreundschaft', 'Den Gast aufnehmen wie Christus (Regula Benedicti 53).'],
  ['Parcitas', [2, 3, 6], 'Genügsamkeit', 'Sparsam mit dem, was man hat.'],
  ['Patientia', [2, 4, 4], 'Geduld', 'Tragen, was sich nicht ändern lässt.'],
  ['Zelus', [2, 4, 5], 'Eifer', 'Der gute Eifer, der zu Gott führt (Regula Benedicti 72).'],
  ['Paupertas', [2, 4, 6], 'Armut', 'Frei von Besitz, um reich in Gott zu sein.'],
  ['Lenitas', [2, 5, 5], 'Milde', 'Nachsichtig im Urteil, sanft im Wort.'],
  ['Virginitas', [2, 5, 6], 'Jungfräulichkeit', 'Ein ungeteiltes Herz für Gott.'],
  ['Reverentia', [2, 6, 6], 'Ehrfurcht', 'Achtung vor Gott, vor dem Heiligen und vor dem Nächsten.'],
  ['Pietas', [3, 3, 3], 'Frömmigkeit', 'Kindliche Liebe zu Gott, eine Gabe des Geistes.'],
  ['Indulgentia', [3, 3, 4], 'Vergebung', 'Schuld erlassen, wie uns erlassen ist.'],
  ['Oratio', [3, 3, 5], 'Gebet', 'Das Herz zu Gott erheben.'],
  ['Amor', [3, 3, 6], 'Zuneigung', 'Herzliche Liebe, die sich verschenkt.'],
  ['Iudicium', [3, 4, 4], 'Urteilskraft', 'Recht urteilen, ohne zu verurteilen.'],
  ['Vigilantia', [3, 4, 5], 'Wachsamkeit', 'Wachet und betet (Mt 26,41).'],
  ['Mortificatio', [3, 4, 6], 'Abtötung', 'Verzicht, der frei macht für Gott.'],
  ['Innocentia', [3, 5, 5], 'Unschuld', 'Niemandem schaden.'],
  ['Contricio', [3, 5, 6], 'Reue', 'Schmerz über die Sünde, aus Liebe zu Gott.'],
  ['Confessio', [3, 6, 6], 'Bekenntnis', 'Die Schuld bekennen und Gott loben.'],
  ['Maturitas', [4, 4, 4], 'Reife', 'Gesetztheit, die nichts überstürzt.'],
  ['Sollicitudo', [4, 4, 5], 'Sorgfalt', 'Fürsorge für die Anvertrauten.'],
  ['Constantia', [4, 4, 6], 'Beständigkeit', 'Fest bleiben, in Glück und Unglück.'],
  ['Intellectus', [4, 5, 5], 'Einsicht', 'Gabe des Geistes, die das Wort tiefer versteht.'],
  ['Suspiratio', [4, 5, 6], 'Sehnsucht', 'Das Seufzen der Seele nach Gott.'],
  ['Fletus', [4, 6, 6], 'Tränen', 'Die Gabe der Tränen, aus Reue und Sehnsucht.'],
  ['Hilaritas', [5, 5, 5], 'Heiterkeit', 'Einen fröhlichen Geber hat Gott lieb (2 Kor 9,7).'],
  ['Compassio', [5, 5, 6], 'Mitleiden', 'Den Schmerz des anderen mittragen.'],
  ['Continentia', [5, 6, 6], 'Enthaltsamkeit', 'Herr über sich selbst sein.'],
  ['Humilitas', [6, 6, 6], 'Demut', 'Die Leiter der Regel Benedikts (Kap. 7) – der höchste Wurf.'],
].map(([la, dice, de, note], i) => ({ i, la, dice, de, note, pts: dice[0] + dice[1] + dice[2] }));

// Feste Tugendbünde: Cardosos Tabelle (2023). Wibold selbst paart nur die Summen (3+18 … 10+11);
// danach passt jede Tugend der Summe s zu jeder der Summe 21-s (siehe tally in logic.js).
const UNION_NAMES = [
  ['Karitas', 'Humilitas'], ['Fides', 'Continentia'], ['Spes', 'Fletus'], ['Fortitudo', 'Compassio'],
  ['Iustitia', 'Confessio'], ['Pax', 'Suspiratio'], ['Compunctio', 'Hilaritas'],
  ['Prudentia', 'Reverentia'], ['Castitas', 'Contricio'], ['Timor', 'Constantia'], ['Gaudium', 'Intellectus'],
  ['Temperantia', 'Sapientia'], ['Misericordia', 'Virginitas'], ['Providentia', 'Mortificatio'],
  ['Sobrietas', 'Innocentia'], ['Astutia', 'Sollicitudo'],
  ['Obedientia', 'Benignitas'], ['Discretio', 'Paupertas'], ['Bonitas', 'Lenitas'], ['Delectatio', 'Amor'],
  ['Simplicitas', 'Vigilantia'], ['Pietas', 'Maturitas'],
  ['Perseverancia', 'Longanimitas'], ['Modestia', 'Mansuetudo'], ['Suavitas', 'Parcitas'],
  ['Hospitalitas', 'Zelus'], ['Patientia', 'Oratio'], ['Indulgentia', 'Iudicium'],
];
const byName = (n) => VIRTUES.find((v) => v.la === n).i;
for (const [a, b] of UNION_NAMES) {
  VIRTUES[byName(a)].partner = byName(b);
  VIRTUES[byName(b)].partner = byName(a);
}

export const KARITAS = 0;

// Kränze (moderne Ergänzung): biblische Tugendreihen, die vollständig im Spiel vorkommen.
export const WREATHS = [
  { id: 'theol', name: 'Göttliche Tugenden', ref: '1 Kor 13,13', bonus: 10, members: ['Fides', 'Spes', 'Karitas'] },
  { id: 'kard', name: 'Kardinaltugenden', ref: 'Weish 8,7', bonus: 10, members: ['Prudentia', 'Iustitia', 'Fortitudo', 'Temperantia'] },
  { id: 'gaben', name: 'Gaben des Geistes', ref: 'Jes 11,2f.', bonus: 15, members: ['Sapientia', 'Intellectus', 'Fortitudo', 'Pietas', 'Timor'] },
  { id: 'fruechte', name: 'Früchte des Geistes', ref: 'Gal 5,22f.', bonus: 30,
    members: ['Karitas', 'Gaudium', 'Pax', 'Patientia', 'Benignitas', 'Bonitas', 'Longanimitas', 'Mansuetudo', 'Fides', 'Modestia', 'Continentia', 'Castitas'] },
].map((w) => ({ ...w, members: w.members.map(byName) }));

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
export const diceLabel = (v) => v.dice.map((d) => ROMAN[d]).join('·');

// Summengruppen: Tugenden je Augensumme (3–18)
export const BY_SUM = {};
for (const v of VIRTUES) (BY_SUM[v.pts] = BY_SUM[v.pts] || []).push(v.i);

// Gesprächsfragen (für Gruppen, Unterricht, Familie): eine offene Frage je Tugend.
const QUESTIONS = {
  Karitas: 'Wem hast du zuletzt Liebe gezeigt, ohne etwas zurückzuerwarten?',
  Fides: 'Worauf oder auf wen vertraust du, wenn es schwierig wird?',
  Spes: 'Worauf hoffst du gerade?',
  Iustitia: 'Wo hast du etwas Ungerechtes erlebt – und was wäre gerecht gewesen?',
  Prudentia: 'Welche kluge Entscheidung hast du einmal getroffen, und wie kamst du darauf?',
  Temperantia: 'Wovon wäre weniger für dich manchmal mehr?',
  Fortitudo: 'Wann hast du Mut gebraucht, um das Richtige zu tun?',
  Pax: 'Wie stiftet man Frieden, wenn zwei sich streiten?',
  Castitas: 'Was heißt es für dich, achtsam mit dem eigenen Körper und mit anderen umzugehen?',
  Misericordia: 'Wann hat dir jemand geholfen, als du es wirklich nötig hattest?',
  Obedientia: 'Auf wen hörst du gern – und warum?',
  Timor: 'Wann hast du zuletzt gestaunt, wie groß Gott oder die Welt ist?',
  Providentia: 'Wofür sorgst du heute schon vor, damit es morgen gut wird?',
  Discretio: 'Wie entscheidest du, wenn zwei Freunde gleichzeitig deine Hilfe brauchen?',
  Perseverancia: 'Wobei bist du drangeblieben, obwohl du aufgeben wolltest?',
  Bonitas: 'Wer ist für dich ein wirklich guter Mensch – und woran merkst du das?',
  Modestia: 'Wann tut es gut, sich selbst nicht so wichtig zu nehmen?',
  Longanimitas: 'Mit wem oder wofür brauchst du einen langen Atem?',
  Mansuetudo: 'Wie kann man stark sein, ohne hart zu werden?',
  Benignitas: 'Welche kleine Freundlichkeit hat dir zuletzt den Tag gerettet?',
  Sapientia: 'Welchen weisen Rat hast du einmal bekommen?',
  Compunctio: 'Wann hat dich ein Wort oder eine Geschichte mitten ins Herz getroffen?',
  Gaudium: 'Worüber hast du dich in letzter Zeit richtig gefreut?',
  Sobrietas: 'Wann ist ein klarer Kopf wichtiger als jeder Spaß?',
  Delectatio: 'Was tust du so gern, dass du dabei die Zeit vergisst?',
  Suavitas: 'Was macht einen Menschen angenehm im Umgang?',
  Astutia: 'Wann hast du eine Täuschung rechtzeitig durchschaut?',
  Simplicitas: 'Was wäre einfacher, wenn alle ehrlich meinten, was sie sagen?',
  Hospitalitas: 'Wo hast du dich einmal richtig willkommen gefühlt?',
  Parcitas: 'Worauf könntest du leicht verzichten?',
  Patientia: 'Wann war Geduld für dich zuletzt schwer?',
  Zelus: 'Wofür brennst du?',
  Paupertas: 'Was braucht man wirklich, um glücklich zu sein?',
  Lenitas: 'Wann ist Milde besser als Strenge?',
  Virginitas: 'Wem oder was möchtest du dein ganzes Herz schenken?',
  Reverentia: 'Wem begegnest du mit besonderer Achtung?',
  Pietas: 'Was bedeutet Glauben oder Beten für dich im Alltag?',
  Indulgentia: 'Wann ist dir Vergeben schwergefallen – oder leicht?',
  Oratio: 'Wofür möchtest du heute danken, oder worum möchtest du bitten?',
  Amor: 'Wie kann man jemandem zeigen, dass man ihn gernhat?',
  Iudicium: 'Wie urteilt man fair über jemanden, ohne ihn zu verurteilen?',
  Vigilantia: 'Worauf solltest du in nächster Zeit besser achtgeben?',
  Mortificatio: 'Auf welche Gewohnheit würdest du gern einmal eine Woche verzichten?',
  Innocentia: 'Wie kann man niemandem schaden – auch nicht mit Worten?',
  Contricio: 'Wie kann man einen Fehler wiedergutmachen?',
  Confessio: 'Warum kann es befreien, einen Fehler zuzugeben?',
  Maturitas: 'Woran merkst du, dass du reifer geworden bist?',
  Sollicitudo: 'Woran merkt man, dass sich jemand um einen kümmert?',
  Constantia: 'Was gibt dir Halt, wenn sich vieles ändert?',
  Intellectus: 'Was hast du erst spät richtig verstanden?',
  Suspiratio: 'Wonach sehnst du dich?',
  Fletus: 'Was kann jemanden trösten, der weint?',
  Hilaritas: 'Was bringt dich zum Lachen?',
  Compassio: 'Wie merkt man, dass jemand Unterstützung braucht?',
  Continentia: 'Wann hast du dich gut im Griff gehabt, obwohl es schwer war?',
  Humilitas: 'Was kannst du von jemandem lernen, den andere übersehen?',
};
for (const v of VIRTUES) v.q = QUESTIONS[v.la];
