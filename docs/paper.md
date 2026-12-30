---
title: "The Probabilities of Wibold's *Ludus regularis*: A Comment on Cardoso (2023)"
subtitle: "Research note"
author: "J. G. Kuhn"
date: "December 2026"
lang: en
---

## Abstract

Cardoso (2023) published winning probabilities for all 56 virtues in Wibold's dice game *Ludus regularis*; an earlier
table by Pulskamp and Otero (2014) differs from Cardoso's in 22 entries. An independent enumeration based on Bethmann's edition
of 1846 reproduces the earlier table in all 56 rows once its two reading choices are adopted. Under the enumeration presented here,
Cardoso's values for 18 of the 20 outcomes with three distinct numbers are half the calculated
probabilities, to the published precision; a weight of 3/216 instead of 6/216 for these outcomes, fitted after the
fact, reproduces 53 of her 56 values. Two points of interpretation are re-examined: the "sixth hour" bounds a period of instruction after the game,
not the game, and her definition of "unions" admits 128 pairs, of which her table shows one
complete matching of 28.

**Keywords:** Ludus regularis; Wibold of Cambrai; medieval dice games; probability; combinatorics

## 1 Two tables

Wibold of Cambrai's tenth-century game is transmitted in book I, chapter 89 of the *Gesta episcoporum Cameracensium*
(Bethmann 1846, pp. 433–437; chapter 88 in Colvener's edition of 1615, which Cardoso uses). The faces of three dice bear
one to six vowels, the number of vowels giving the value of the face, and a tetrahedral "pyramid" carries
the consonants. The unordered triple of values designates one of 56 virtues; the player wins it, if no one holds it yet, when the vowels showing
contain those of its name and the face the pyramid rests on carries one of its consonants. Wibold's shorter variant,
which looks only at the sum of pips and awards all virtues of that sum (*ad summam simul collatam respiciens*, p. 437;
Pulskamp and Otero's "simplified game"), is not considered here.

Pulskamp and Otero (2014, Table 3) gave counts out of 864 equally likely initial outcomes (216 ordered outcomes of the
dice, four faces of the pyramid). Cardoso (2023, Table 3, p. 58) gave percentages
to three decimal places and based further conclusions on them. Cardoso (p. 51) takes the English virtue names from a
page of Pulskamp and Otero's web article, giving only its URL, not the authors, and does not discuss their probabilities.

## 2 An independent enumeration

The dice, the pyramid and the table of virtues were checked against the page images of Bethmann (1846, pp. 434, 436): the vowels run
as one continuous cycle A E I O V over the faces with one to six vowels, so that die 1 reads A | EI | OVA | EIOV |
AEIOV | AEIOVA, and dice 2 and 3 run alike from E and from I; the pyramid carries
B C D F, G H K L, M N P R and S T X Z. All devices are assumed fair and independent, as are successive throws. Each vowel
must be showing at least as often as it occurs in the name; initial I or V before a vowel is consonantal (*Iudicium*, *Iustitia*,
*Vigilantia*, *Virginitas*), as Pulskamp and Otero's count for *Iustitia* presupposes (their text notes that otherwise no ordering fits); names are spelled as in the edition's table (p. 434). Whether
an internal *v* in the edition's spelling counts as a vowel or, with Pulskamp and Otero, as a consonant changes no
result. The enumeration was written independently of the
game's rule code, which the script imports only for a final comparison, but shares its transcription of the table.

For every virtue except *Karitas*, the probability of winning it in one turn on an empty board is (readable ordered
outcomes × matching pyramid faces)/864; for *Castitas* (I·II·IV), 2 × 2/864 = 4/864. The initial throw for *Karitas*
(I·I·I) lacks a second A, and Wibold allows a second throw for it alone (*bina post primam examinetur proiectione*, p. 437) without saying
which dice are thrown again.
Colvener (1615, p. 468; Bethmann's n. 41, p. 437) offers two readings: all dice again, showing two A's
and one I by themselves, or only the die showing E, which must show A; *Karitas* is then won with probability
0.254 % or 0.231 %. Pulskamp and Otero throw one die again, which gives
the value of the second reading. I assume that all three dice are thrown again, that the letters of the first throw still count, so that one A completes the name, and that
the pyramid is kept; Cardoso's published value is consistent with the same assumptions (she specifies "a second roll of the cubic dice", p. 52),
so the agreement on *Karitas* is shared, not independent. As each die has an A on four of its six faces, this gives
1/216 × 3/4 × (1 − (2/6)³) = 1/216 × 3/4 × 26/27 = 13/3888 ≈ 0.334 %. A turn is the initial throw together with this
further throw where it applies.

The result agrees with Pulskamp and Otero in 54 of 56 rows. Besides *Karitas*, the exception is *Perseverancia*: their
Table 3 has PERSEUERANTIA, with T as in the accusative *Perseverantiam* of the running text (p. 435), so that the face B C D F no longer matches and the count falls
from 6 to 4; the table on p. 434 has *Perseverancia*. With both of their choices the enumeration reproduces their values
for all 56 virtues and for winning nothing (447/864), and their expected number of turns until all virtues are taken,
1,656.05, from the coupon collector integral

$$E[T]=\int_0^\infty\Bigl[1-\prod_{v=1}^{56}\bigl(1-e^{-p_v t}\bigr)\Bigr]\,dt,$$

where $p_v$ is the probability of winning virtue $v$ in one turn (turns that win nothing are allowed for; the integral
is evaluated numerically). Their formula has 57 factors, including the null outcome; only the 56 virtues need to be
collected, and the two values agree to four decimal places (1,656.0514). Under the assumptions of this note, a turn on an empty
board wins a virtue with probability 3779/7776 ≈ 48.6 %. The appendix lists all values.

## 3 The pattern in Cardoso's table

Cardoso's values agree with this enumeration in 35 of 56 rows, including *Karitas*. The 21 differences follow a
pattern:

- **All 20 outcomes with three distinct numbers differ.** For 18 of them her value is, to the published precision,
  half the value calculated here, and for 17 of these also half of Pulskamp and Otero's (e.g. *Pax*, I·II·III:
  12/864 ≈ 1.389 % in both enumerations, 0.694 % in Cardoso).
- Of the 36 outcomes with a repeated number only *Fortitudo* (I·II·II) differs; her value is twice the value calculated here.

An unordered triple has six orderings among the 216 if its numbers are distinct, three if two coincide, one if all
three do. Assigning 3/216 instead of 6/216 to each triple of distinct numbers, a weight chosen after seeing the pattern,
reproduces **53 of Cardoso's 56 values**. These
weights add up to 13/18, not 1; they describe the published numbers but do not identify the procedure behind them.
One detail fits only partly: Cardoso writes *Perseverantia*, yet her value is half that for the edition's spelling;
with her spelling the model reproduces 52 values. With the edition's spelling, the three unexplained discrepancies are
*Fortitudo*, *Parcitas* and *Providentia*.

Mostly because of the halvings (11.2 of the 13.0 percentage points), Cardoso's percentages add up to 35.6 %, against 48.6 % here. She finds no relationship between point value (sum of
pips) and probability (p. 59). Across the 56 virtues the correlation, taken descriptively (the virtues are not independent observations), is weak to moderate but positive: Pearson's
*r* ≈ 0.30 with the values of this note, and 0.38 with her own. The mean probability per virtue (over one to six virtues per sum) increases strictly from
sum 4 (0.231 %) to sum 14 (1.244 %), while sum 3 and sums 15 to 18 lie below that maximum. Whether Wibold intended any
such relation cannot be decided from these figures. In her Table 3 *Benignitas* and *Intellectus* share the top value (1.389 %, p. 58); in the
present enumeration *Benignitas* alone is most likely (2.778 %); its roll I·V·VI is one of the triples her table halves.

## 4 Two points of interpretation

Translations from the Latin are my own. Pulskamp and Otero translate the passages concerned in the same
sense; the points below concern Cardoso's reading.

**The sixth hour.** After all virtues have been shared out (*virtutes omnes sortibus partiantur*), the text continues
(p. 437): *Et usque ad oram illius diei sextam eminentiores, inferiores sui discipulos vocantes, suadere debebunt, ut
virtutes quae eis sorte desunt, bonis moribus satagant impetrare* – "and until the sixth hour of that day those who
have won more, calling the others their disciples, shall urge them to strive to obtain by good conduct the virtues that
the lot has denied them". On the natural construction, *usque ad oram … sextam* modifies *suadere debebunt*; Pulskamp and Otero's translation has the same
construction (their note 15 gives the hour as noon). On this reading the sixth hour bounds the instruction, not the game. Cardoso (pp. 55, 85) reads it as an alternative end: play stops at noon, before all virtues are assigned, and
the highest score wins. The other early endings she ascribes to Wibold on p. 85 (29, 10 or 15 virtues) come from Colvener's commentary (1615, p. 469), which she quotes as such on p. 57. Wibold himself grants precedence (*prelatura*) to those
with more virtues (*hi qui vel una ceteris amplius superabundaverint*, "those who have even one more than the others"),
with *Karitas* counting for two virtues if needed, which Colvener explains as a tie-break (1615, p. 467; Bethmann's n. 40,
p. 437).

**Unions.** Cardoso defines unions as pairs of virtues whose "sum is 21 points" (p. 53); her example joins *Fletus*
(16) with *Fortitudo* (5). Her Table 2 arranges all 56 virtues in 28 disjoint pairs and does not pair *Fletus* with *Fortitudo*
(it has Spes–Fletus and Fortitudo–Compassio), so it apparently shows one possible pairing, not all admissible pairs; Pulskamp and Otero likewise name all three
virtues of sum 15 as complements of *Pax*. Under the definition, the numbers of virtues
with sums 3 to 10 (1, 1, 2, 3, 4, 5, 6, 6) and their mirror images give 1² + 1² + 2² + 3² + 4² + 5² + 6² + 6² = **128**
pairs. Wibold himself groups the virtues by these sums (pp. 434–435: *Sunt igitur 3, 4, 17 et 18, qui
singulas …; 5 et 16, qui binas …*) and notes that sums paired from both ends *vigesimum primum … semper exprimunt
numerum*, "always express the twenty-first number" (p. 434); he gives no rule for scoring such pairs, and the
definition leaves open whether a virtue may count in more than one union.

## 5 Conclusion

With two reading choices aligned, the enumeration reproduces all of Pulskamp and Otero's values. Of the 21 differences
from Cardoso's table, 18 are halvings of outcomes with three distinct numbers. For the reading
adopted here, the appendix gives the resulting probabilities.

## Data availability

The repository <https://github.com/Poridur/ludus-regularis> contains this note, the script `tools/rechnung.mjs`, the
transcribed virtue table (`src/virtues.js`), the comparison values transcribed from Cardoso (2023) and Pulskamp and
Otero (2014), and a playable reconstruction of the game (GNU GPL, version 3 or later). The comparison values are
stated in the script; `node tools/rechnung.mjs` reproduces all calculated values, comparisons and the appendix table.
This note refers to version 0.4.9 (Git tag `v0.4.9`).

## Use of AI tools

Large language models were used in preparing this note: Claude (Anthropic) for programming, the computations, the
collation of the sources and the drafting of the text, and Codex (OpenAI) for an independent recomputation and critical
reviews of the manuscript. All calculations can be reproduced with the published code and data, without these tools.
The author is responsible for the content.

## References

Bethmann, L. C. (ed.) (1846). *Gesta episcoporum Cameracensium*. In *Monumenta Germaniae Historica, Scriptores* 7
(pp. 393–488 for books I–III). Hannover: Hahn.

Cardoso, C. (2023). Ludus Regularis: The Clergy Game. *Board Game Studies Journal* 17(1), 47–92.
<https://doi.org/10.2478/bgs-2023-0002>

Colvener, G. (ed.) (1615). *Chronicon Cameracense et Atrebatense*. Douai: Jean Bogard. Book I, chapter 88 at pp. 142–153;
notes at pp. 460–471 (the notes at pp. 467–468 are excerpted in Bethmann's nn. 40–41).

Pulskamp, R. J., & Otero, D. E. (2014). Wibold's Ludus Regularis, a 10th Century Board Game. *Convergence*
(Mathematical Association of America), June 2014. <https://doi.org/10.4169/convergence20140601>

## Appendix: probabilities of the 56 virtues

*p(roll)*: share of the 216 ordered outcomes that designate the virtue. *Readable*: share of these outcomes whose
visible vowels cover all vowels of the name, with multiplicity. *Faces*: share of pyramid faces with at least one
consonant of the name. *P*: probability of winning the virtue in one turn on an empty board, the product of the three
shares; for *Karitas*, *Readable* gives the probability of success on the further throw. Percentages are rounded. *P&O 2014*: Pulskamp and Otero, Table 3, as counts out of 864;
† marks a difference explained in section 2. *Cardoso 2023*: Table 3; \* marks a difference from this note. Spellings
follow the edition (Cardoso: *Justitia*, *Judicium*, *Perseverantia*, *Contritio*).

| Roll | Virtue | p(roll) | Readable | Faces | P (this note) | P&O 2014 | Cardoso 2023 |
|---|---|--:|--:|--:|--:|--:|--:|
| I·I·I | Karitas | 1/216 | 2nd throw 26/27 | 3/4 | 13/3888 ≈ 0.334 % | 2/864 † | 0.334 % |
| I·I·II | Fides | 3/216 | 1/3 | 2/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| I·I·III | Spes | 3/216 | 3/3 | 2/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| I·I·IV | Iustitia | 3/216 | 1/3 | 1/4 | 1/864 ≈ 0.116 % | 1/864 | 0.116 % |
| I·I·V | Prudentia | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| I·I·VI | Temperantia | 3/216 | 3/3 | 2/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| I·II·II | Fortitudo | 3/216 | 1/3 | 3/4 | 3/864 ≈ 0.347 % | 3/864 | 0.694 % \* |
| I·II·III | Pax | 6/216 | 6/6 | 2/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| I·II·IV | Castitas | 6/216 | 2/6 | 2/4 | 4/864 ≈ 0.463 % | 4/864 | 0.231 % \* |
| I·II·V | Misericordia | 6/216 | 2/6 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.347 % \* |
| I·II·VI | Obedientia | 6/216 | 2/6 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.347 % \* |
| I·III·III | Timor | 3/216 | 2/3 | 2/4 | 4/864 ≈ 0.463 % | 4/864 | 0.463 % |
| I·III·IV | Providentia | 6/216 | 3/6 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 0.347 % \* |
| I·III·V | Discretio | 6/216 | 4/6 | 3/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| I·III·VI | Perseverancia | 6/216 | 2/6 | 3/4 | 6/864 ≈ 0.694 % | 4/864 † | 0.347 % \* |
| I·IV·IV | Bonitas | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| I·IV·V | Modestia | 6/216 | 6/6 | 3/4 | 18/864 ≈ 2.083 % | 18/864 | 1.042 % \* |
| I·IV·VI | Longanimitas | 6/216 | 2/6 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.347 % \* |
| I·V·V | Mansuetudo | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| I·V·VI | Benignitas | 6/216 | 6/6 | 4/4 | 24/864 ≈ 2.778 % | 24/864 | 1.389 % \* |
| I·VI·VI | Sapientia | 3/216 | 3/3 | 2/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| II·II·II | Compunctio | 1/216 | 1/1 | 3/4 | 3/864 ≈ 0.347 % | 3/864 | 0.347 % |
| II·II·III | Gaudium | 3/216 | 2/3 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| II·II·IV | Sobrietas | 3/216 | 2/3 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| II·II·V | Delectatio | 3/216 | 2/3 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.694 % |
| II·II·VI | Suavitas | 3/216 | 1/3 | 1/4 | 1/864 ≈ 0.116 % | 1/864 | 0.116 % |
| II·III·III | Astutia | 3/216 | 2/3 | 1/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| II·III·IV | Simplicitas | 6/216 | 2/6 | 4/4 | 8/864 ≈ 0.926 % | 8/864 | 0.463 % \* |
| II·III·V | Hospitalitas | 6/216 | 4/6 | 3/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| II·III·VI | Parcitas | 6/216 | 6/6 | 3/4 | 18/864 ≈ 2.083 % | 18/864 | 0.694 % \* |
| II·IV·IV | Patientia | 3/216 | 1/3 | 2/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| II·IV·V | Zelus | 6/216 | 6/6 | 2/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| II·IV·VI | Paupertas | 6/216 | 4/6 | 2/4 | 8/864 ≈ 0.926 % | 8/864 | 0.463 % \* |
| II·V·V | Lenitas | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| II·V·VI | Virginitas | 6/216 | 4/6 | 3/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| II·VI·VI | Reverentia | 3/216 | 2/3 | 2/4 | 4/864 ≈ 0.463 % | 4/864 | 0.463 % |
| III·III·III | Pietas | 1/216 | 1/1 | 2/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| III·III·IV | Indulgentia | 3/216 | 2/3 | 4/4 | 8/864 ≈ 0.926 % | 8/864 | 0.926 % |
| III·III·V | Oratio | 3/216 | 2/3 | 2/4 | 4/864 ≈ 0.463 % | 4/864 | 0.463 % |
| III·III·VI | Amor | 3/216 | 3/3 | 1/4 | 3/864 ≈ 0.347 % | 3/864 | 0.347 % |
| III·IV·IV | Iudicium | 3/216 | 1/3 | 2/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| III·IV·V | Vigilantia | 6/216 | 2/6 | 3/4 | 6/864 ≈ 0.694 % | 6/864 | 0.347 % \* |
| III·IV·VI | Mortificatio | 6/216 | 4/6 | 3/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| III·V·V | Innocentia | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| III·V·VI | Contricio | 6/216 | 6/6 | 3/4 | 18/864 ≈ 2.083 % | 18/864 | 1.042 % \* |
| III·VI·VI | Confessio | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| IV·IV·IV | Maturitas | 1/216 | 1/1 | 2/4 | 2/864 ≈ 0.231 % | 2/864 | 0.231 % |
| IV·IV·V | Sollicitudo | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| IV·IV·VI | Constantia | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| IV·V·V | Intellectus | 3/216 | 3/3 | 4/4 | 12/864 ≈ 1.389 % | 12/864 | 1.389 % |
| IV·V·VI | Suspiratio | 6/216 | 6/6 | 2/4 | 12/864 ≈ 1.389 % | 12/864 | 0.694 % \* |
| IV·VI·VI | Fletus | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| V·V·V | Hilaritas | 1/216 | 1/1 | 3/4 | 3/864 ≈ 0.347 % | 3/864 | 0.347 % |
| V·V·VI | Compassio | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| V·VI·VI | Continentia | 3/216 | 3/3 | 3/4 | 9/864 ≈ 1.042 % | 9/864 | 1.042 % |
| VI·VI·VI | Humilitas | 1/216 | 1/1 | 3/4 | 3/864 ≈ 0.347 % | 3/864 | 0.347 % |
