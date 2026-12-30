// Ludus regularis – Wibolds Tugendspiel – Copyright (C) 2026 J. G. Kuhn
// SPDX-License-Identifier: GPL-3.0-or-later
// Texte zusätzlich unter CC BY-SA 4.0.
export const RULES_HTML = {
  en: `
        <p><b>Wibold</b>, a cleric and later (probably 971/972) bishop of Cambrai, saw his fellow clerics gambling with dice – church law forbade it. Rather than merely prohibiting it, he invented a dice game in which one wins <i>virtues</i>: the <i>Ludus regularis</i>. It has come down to us in the Deeds of the Bishops of Cambrai (11th century); in 1615 Georg Colvener printed it together with game boards.</p>
        <h3>Basic rule</h3>
        <p>Three dice give 56 different throws, and each throw belongs to a virtue. Players take turns. If a virtue has already been taken, the throw comes to nothing – no one may claim it again in the same game.</p>
        <h3>Variants</h3>
        <p><b>Sum</b> (Wibold's short way): One throws only the three dice and adds up the pips. One receives <i>all</i> the virtues of that sum that are still free – up to six at once. Wibold calls this “perhaps more effective and more pleasant for some”.</p>
        <p><b>Vowels</b> (Wibold's full rule): Instead of pips, the dice show vowels (A E I O V). In addition there is a four-sided pyramid carrying consonants, which is read on the face it rests on. One wins a virtue if the vowels showing on the dice can be put together to form its vowels and the pyramid shows one of its consonants – “if we are able”. With <i>Read yourself</i> you search for the letters yourself. <i>Caritas</i> (I·I·I) lacks a second A: if the consonant fits, the dice are thrown again. This is the only second throw Wibold allows. He does not say how many dice fall again; Colvener considers two readings in 1615. Here all three fall again, and one A is enough.</p>
        <p><b>Pips</b>: Wibold's table with ordinary dice – each of the 56 throws is a virtue, without letters.</p>
        <p><b>Wheel</b>: Colvener's round board of 1615 with a pointer. Every virtue is equally likely.</p>
        <h3>End</h3>
        <p>Wibold lets the game run until all virtues are distributed. Afterwards the winners are to admonish the others, as their pupils, “until the sixth hour” (noon), to acquire by good conduct the virtues that the lot has denied them. Colvener proposed shorter goals: whoever first has 10 or 15, or a majority of 29. A fixed number of throws is a modern addition.</p>
        <h3>Scoring</h3>
        <p><b>Count</b> (after Wibold): Whoever has even one virtue more wins. <i>Caritas</i>, the “twofold” one, counts for two if necessary: it decides a tie. If it is still equal, both are to “be one in love and call each other brothers”. The winners call the others their pupils and admonish them to acquire the missing virtues through good conduct; the others call them masters.</p>
        <p><b>Points &amp; unions</b> (a later interpretation): Each virtue counts the sum of its pips. Wibold arranges the sums in pairs (3 and 18, 4 and 17 … 10 and 11, each 21) and interprets the numbers spiritually. From this Carla Cardoso derived a scoring in 2023: two virtues with the sum 21 form a union and count double the higher value, with <i>Caritas</i> counting double. According to Wibold's order (and Cardoso's own example), each virtue of sum s fits with each virtue of sum 21−s; her table, by contrast, sets 28 pairs side by side in rows.</p>
        <h3>How probable?</h3>
        <p>Under Wibold's full rule, a throw of three dice and the pyramid lets one read a virtue in 48.6&nbsp;% of cases. The rarest is <i>Caritas</i> with 0.33&nbsp;%, because it needs the second throw. With the short way (Sum), on average about 338 throws are needed until all 56 virtues are taken. All values have been recalculated exactly; apart from two readings they agree with Pulskamp/Otero (2014), and they differ from Cardoso's table (2023) in 21 cases, mostly by half.</p>
        <h3>Modern additions</h3>
        <p><b>Re-throw:</b> If a throw comes to nothing, you may once throw one die (or the pyramid) again. Wibold expressly forbids this – here it is an offer for more decisions.</p>
        <p><b>Wreaths:</b> Bonus for complete biblical series: Divine virtues (+10), Cardinal virtues (+10), Gifts of the Spirit (+15), Fruits of the Spirit according to Gal 5 (+30).</p>
        <p><b>Reading puzzle:</b> After passing, the game shows the correct letters; after each virtue won you may guess its meaning.</p>
        <p><b>Conversation questions:</b> For each virtue won, an open question – meant for groups, teaching and families. At the end, every person at the table receives their question.</p>
        <h3>Why?</h3>
        <p>“Win without pride; lose without shame.” The game is not played for money. It is meant to fix the names of the virtues in the memory – they are acquired through life.</p>
        <p class="src">Sources: Gesta episcoporum Cameracensium I 89, ed. L. C. Bethmann, MGH SS 7 (1846), pp. 433–437; G. Colvener, Chronicon Cameracense et Atrebatense (Douai 1615), I 88 with notes; R. J. Pulskamp, D. E. Otero, “Wibold's Ludus Regularis, a 10th Century Board Game”, MAA Convergence (2014); C. Cardoso, “Ludus Regularis: The Clergy Game”, Board Game Studies Journal 17 (2023), pp. 47–92; J. G. Kuhn, “The Probabilities of Wibold's Ludus regularis: A Comment on Cardoso (2023)”, research note (2026), github.com/Poridur/ludus-regularis. Initial I and V before a vowel count as consonants (as Pulskamp/Otero assume for Iustitia).</p>
        <p class="src">© 2026 J. G. Kuhn. Program under GPL-3.0, texts also under CC BY-SA 4.0.</p>
      `,
  la: `
        <p><b>Wibold</b>, archidiaconus Noviomensis et postea (fortasse anno 971/972) episcopus Cameracensis, clericos alea ludentes videns – canon enim clericos aleatores fore interdicit – non tantum vetare, sed ludum invenire voluit, quo <i>virtutes</i> lucrentur: <i>ludum regularem</i>. Traditus est in Gestis episcoporum Cameracensium (saec. XI); anno 1615 Georgius Colvenerius eum cum tabulis ludi edidit.</p>
        <h3>Regula fundamentalis</h3>
        <p>Tres tesserae quinquaginta sex iactus diversos efficiunt, quorum quisque ad unam virtutem pertinet. Per vices ludetur. Si virtus iam data est, iactus irritus est: nemo eandem in eodem ludo iterum vindicare potest.</p>
        <h3>Modi ludendi</h3>
        <p><b>Summa</b> (brevior Wiboldi ratio): Tantum tres tesserae iaciuntur, et puncta simul collata numerantur. Quaecumque virtutes huius summae adhuc vacant, omnes accipit – usque ad sex simul. Wibold ait idem „alio modo efficacior lubentiorque fortasse aliquibus fieri“ posse, non ad vim elementorum, sed „ad summam simul collatam respiciens“.</p>
        <p><b>Vocales</b> (plena Wiboldi regula): Tesserae pro punctis vocales (A E I O V) ferunt; accedit pyramis trigona, quattuor superficies habens, cum consonantibus, quae in ea facie legitur, super qua iacet. Virtutem obtinet, qui vocales eius ex tesseris componere et in pyramide unam consonantium eius invenire potest – „si valemus“. Cum <i>Ipse lege</i>, litteras ipse quaeris. <i>Caritas</i> (I·I·I) secundo A caret: si consonans congruit, tesserae iterum iaciuntur. Hic unicus iactus iteratus est, quem Wibold concedit. Quot tesserae denuo cadant, Wibold non dicit; Colvenerius anno 1615 duas lectiones proponit. Hic omnes tres denuo iaciuntur, et unum A sufficit.</p>
        <p><b>Puncta</b>: Tabula Wiboldi cum tesseris vulgaribus – quilibet ex 56 iactibus virtus est, sine litteris.</p>
        <p><b>Rota</b>: Rota circularis Colvenerii anno 1615 cum indice. Omnes virtutes aeque probabiles sunt.</p>
        <h3>Finis</h3>
        <p>Wibold ludi permittit, donec omnes virtutes distributae sint. Deinde victores ceteros tamquam discipulos suos admonere debent, ut virtutes quae eis sorte desunt, bonis moribus adipisci studeant: „usque ad oram illius diei sextam“ (meridies). Colvenerius breviores metas proposuit: qui primus decem aut quindecim virtutes habet, vel maiorem partem ex viginti novem. Fixus iactuum numerus additamentum recens est.</p>
        <h3>Ratio computandi</h3>
        <p><b>Numerus</b> (secundum Wibold): Qui vel una virtute ceteris amplius superabundaverit, vincit. <i>Caritas</i>, „gemina“, pro duabus computatur, si opus est: ea paritatem decidit. Si adhuc aequum est, ambo „una semper sint caritate concordes, et fraterno gratulentur nomine“. Victores ceteros discipulos vocant et admonent, ut virtutes quae desunt bonis moribus adipisci studeant; illi eos „non aliter nuncupare audeant, quam magistros“.</p>
        <p><b>Puncta et foedera</b> (interpretatio posterior): Quaeque virtus summam suorum punctorum numerat. Wibold summas binas coniungit (3 et 18, 4 et 17 … 10 et 11, singulae 21) numerosque spiritualiter explicat. Ex hoc Carla Cardoso anno 2023 rationem computandi formavit: duae virtutes summae 21 foedus efficiunt et duplum maioris pretii valent, <i>Caritas</i> duplicata. Secundum ordinem Wiboldi (et exemplum ipsius Cardoso) quaeque virtus summae s cum qualibet summae 21 − s congruit; eius autem tabula 28 paria in ordinibus collocat.</p>
        <h3>Quam probabile?</h3>
        <p>Secundum plenam Wiboldi regulam iactus trium tesserarum et pyramidis in 48.6&nbsp;% casuum virtutem legere sinit. Rarissima est <i>Caritas</i> cum 0.33&nbsp;%, quia iactu secundo indiget. Brevi ratione (Summa) ad 338 fere iactus opus est, donec omnes 56 virtutes distributae sint. Omnes numeri accurate recalculati sunt; praeter duas lectiones cum Pulskamp et Otero (2014) congruunt, a Cardoso autem tabula (2023) in 21 casibus discedunt, plerumque ad dimidium.</p>
        <h3>Additamenta recentiora</h3>
        <p><b>Iactus iteratus:</b> Si iactus irritus est, semel tesseram (aut pyramidem) denuo iacere licet. Wibold hoc expresse vetat – hic oblatio est ad plures decisiones.</p>
        <p><b>Coronae:</b> Bonus pro seriebus biblicis completis: Virtutes divinae (+10), Virtutes cardinales (+10), Dona Spiritus (+15), Fructus Spiritus secundum Gal 5 (+30).</p>
        <p><b>Aenigma legendi:</b> Post iactum irritum ludus veras litteras ostendit; post quamque virtutem lucratam eius significationem divinare licet.</p>
        <p><b>Quaestiones colloquii:</b> Pro quaque virtute lucrata quaestio aperta – in coetibus, schola et familia. In fine unusquisque ad mensam suam quaestionem accipit.</p>
        <h3>Quorsum?</h3>
        <p>„In quibus adquirendis si vincas, non elationem, si vincaris, non habebis confusionem.“ Non pecuniae causa luditur. Ludus nomina virtutum memoriae imprimere debet; virtutes autem vita ipsa adquiruntur.</p>
        <p class="src">Fontes: Gesta episcoporum Cameracensium I 89, ed. L. C. Bethmann, MGH SS 7 (1846), pp. 433–437; G. Colvener, Chronicon Cameracense et Atrebatense (Douai 1615), I 88 cum notis; R. J. Pulskamp, D. E. Otero, „Wibold's Ludus Regularis, a 10th Century Board Game“, MAA Convergence (2014); C. Cardoso, „Ludus Regularis: The Clergy Game“, Board Game Studies Journal 17 (2023), pp. 47–92; J. G. Kuhn, „The Probabilities of Wibold's Ludus regularis: A Comment on Cardoso (2023)“, commentariolum investigationis (2026), github.com/Poridur/ludus-regularis. I et V initiales ante vocalem pro consonantibus habentur (sicut Pulskamp et Otero de Iustitia).</p>
        <p class="src">© 2026 J. G. Kuhn. Programma sub licentia GPL-3.0, textus etiam sub CC BY-SA 4.0.</p>
      `,
};
