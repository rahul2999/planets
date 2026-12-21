# Reading Yoga matches

Choose **Yogas** on a chart. For a division such as D9, use **D9 only**, **Both** or **D1 only** to compare with the birth chart. A shared rule may involve different planets. The expanded card shows the planets in the selected division, except under **D1 only**, which shows the birth positions. Search and group filters narrow the list. Reports use every match in the chosen chart.

## How the counts work

Planets checks 387 conditions in D1. This total includes specific variants of broader rules. Several rules can describe the same arrangement. A count is neither a strength score nor a count of independent effects.

| Checks | Scope and reading convention |
| ---: | --- |
| 28 | The original 21 Yoga and seven Dosha checks, including selected cancellation rules. |
| 40 | Additional named combinations including 14 Dhana conditions. See *Brihat Parashara Hora Shastra*, chapters 36–38 and 41. |
| 24 | Additional *Phaladipika* conditions, including Gauri, Mahabhagya, Pushkala, Srikantha, Virinchi, Akhanda Samrajya and alternate rules for Kahala, Lakshmi, Parvata and Srinatha. See chapters 6 and 7. |
| 32 | Nabhasa patterns among the seven classical planets. See *Brihat Parashara Hora Shastra*, chapter 35 and *Brihat Jataka*, chapter 13. |
| 24 | Two conditions for each house, using its lord and planetary influences. See *Phaladipika*, chapter 6. |
| 44 | Seventeen additional classical patterns, ten Raja combinations, fifteen Raja Sambandha checks and two resource patterns from P. V. R. Narasimha Rao, *Vedic Astrology*, sections 11.6–11.8 and 11.10. |
| 12 | Exaltation in H2 and the first eleven Daridra conditions in *Vedic Astrology*, sections 11.9–11.10. |
| 66 | Distinct house pairs for Parivartana. Dainya includes houses 6, 8 or 12. Of the remaining pairs, Khala includes house 3 and Maha covers the rest. See *Phaladipika*, chapter 6. |
| 117 | Additional two to six planet conjunctions, grouped by the number of classical planets as in *Saravali*, chapters 15–19. The Sun–Mercury and Moon–Mars pairs already have named rules that also apply within larger groups. |

Search accepts spelling variants such as **Vasi** for Voshi and **Vallaki** for Veena. It ignores case, accents and spaces. Enter **Phaladipika 6.35** to see two definitions from the same verse. Source notes identify the text behind a condition. The English descriptions and reflections are written for Planets.

## Calculation choices

- Planets uses the original ascending sign of each chart. Rotating a diagram changes the view. A projection transforms the ascending degree and each planet before testing signs and whole-sign houses. A rule referring explicitly to the natal Navamsha uses the birth positions. Combustion always uses actual birth longitudes.
- Kala Sarpa uses an opposing node axis. Divisional projections can break that relationship, so they use 386 checks. The comparison uses the rules available in both charts.
- The seven classical planets include the Sun and Moon. New house and shape rules use Mercury, Jupiter and Venus as natural benefics and Sun, Mars and Saturn as natural malefics unless the rule states otherwise. The new conjunction groups ignore the nodes and require the exact group in one sign.
- Nabhasa number patterns normally give way to more specific arrangements. Planets also shows Gola whenever all seven share one sign so the single-sign pattern remains visible alongside a modality. Mridanga uses a strong Lagna lord and accepts an angle, trine, own sign or exaltation for the other planets.
- Mahabhagya checks both traditional day and night patterns without using gender. Where the local solar day cannot be established, this rule cannot produce a match. The Vargottama ninth lord test compares the selected lord’s natal D1 and D9 signs, including when viewing D9.
- Neecha Bhanga checks the ruler of the planet’s occupied sign and the ruler of its exaltation sign. Either can qualify by occupying an angle from Lagna or Moon. The result names the planet and qualifying rulers.
- Traditions differ. Each card states the test used here. Applying a natal definition to a division is a way to compare placements. The possible benefits and challenges are prompts for reflection. They do not predict outcomes.

See the [original checks](../src/astrology/analysis.ts), [additional definitions](../src/astrology/yogas/catalogue.ts) and [tests](../tests/unit/astrology/yogas.test.ts).

## Additional classical patterns

Guru Mangala includes conjunction and opposition. Trilochana requires three distinct signs in one trine. Chapa has two entries because the Nabhasa shape and the exchange of the fourth and tenth lords are different conditions.

For the Raja Sambandha group, AK, AmK and PK mean Atmakaraka, Amatyakaraka and Putrakaraka. These roles follow the eight-karaka birth order. The selected division supplies their placements. Explicit natal D9 and multi-chart conditions retain the stated source divisions. Mercury, Jupiter and Venus are the benefic group and the Sun, Mars and Saturn the malefic group here. Interpretations are prompts for reflection.

## The 184-entry index

Select **Yoga index** or search for **Y1** through **Y184**. The [numbered table](yoga-index.md) lists the definition, reference and a synthetic example for each. These are Planets identifiers. The feature request gives a count without a named list, so an exact match to an unspecified catalogue cannot be established.

The index covers 21 original Yogas, 40 additional named and wealth conditions, all 32 Nabhasa shapes, 20 house rules, 18 additional Phaladipika rules, 41 additional classical combinations and 12 more resource rules. Individually specified Raja, Raja Sambandha, Dhana and Daridra combinations have separate entries. The full list also retains the following outside the index.

- Seven Dosha checks in D1, six in projections, plus the 117 generic conjunctions and 66 individual exchanges.
- Six alternate readings for Adhi, Vasumati, Lakshmi, Parvata, Kahala and Srinatha.
- Separate house rules sharing the names Chamara, Chatra, Parijata and Musala, plus alternative Brahma and Chapa conditions. The public exchange condition repeats the H1 and H10 exchange.

### Source differences

Y39 uses the *mitrocca* reading of the Kurma verse in Brihat Parashara Hora Shastra (verse 22 in that recension). Benefics in H5, H6 and H7 may qualify by own, friendly or exalted sign here or in natal D9. For H1, H3 and H11 use a natural friend’s sign or exaltation. The own-or-exalted reading in 36.23–24 of another edition cannot fill all three houses using just Sun, Mars and Saturn. The test swaps two malefics without changing house coverage.

Y171–Y184 use P. V. R. Narasimha Rao, *Vedic Astrology: An Integrated Approach*, pp. 141–143, compared with Brihat Parashara Hora Shastra 42. The resource checks use the primary Marakas (H2 and H7 lords), whole-sign full aspects and the stated conjunctions. A planet cannot join itself. In condition 10 the difficult houses are H6, H8 and H12 and the supportive houses are H1, H5 and H9. In condition 11 a distinct trinal lord joining or aspecting the candidate cancels that candidate. The rule checks placement only. These readings do not assess a person's wealth.
