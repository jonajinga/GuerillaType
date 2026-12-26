# pages-1: how it was made and read

Made on December 26, 2026, by the second way tried in plans/facts.md, "Bringing the cost down": five facts from one good page. The set holds 117 facts from 24 pages: 99 from 20 pages, and 18 from the four pages of the small trial before it. It is not signed, and nothing is built from it until the coordinating session has read its sample (`npm run long-facts -- --sample=pages-1`).

The pages come from UNESCO, NASA, the European Space Agency, the U.S. Geological Survey, the National Human Genome Research Institute, the Smithsonian's National Zoo, English Heritage, the National Archives, and the National Park Service. They tell of Chile, Jordan, Zimbabwe, the Netherlands, Peru, India, Iran, Britain, Indonesia, the United States, and the ten countries of the Struve Arc, in nine topics. Every page was opened on that day.

## The readings of the 100

- **Second reading,** each fact against its whole page and beside what the encyclopedia says nearest to it: 52 passed, 47 were mended (33 for truth, 13 for clarity, 1 for fitness), and 1 was dropped.
- **Third reading,** of all that was left, by the session that planned the set and wrote none of it: 2 faults of truth and 2 of wording. The ice of Greenland was said to cover almost the whole country, and a cell was said to lose the last of its telomere before it stops dividing. The limit set for the trial was 5.
- **Every mend was read by somebody who had not written it.** The planning session read the second reader's mends. The second reader read the planning session's, and all 19 facts of the small trial, of which it mended 9 more. In two of those 9 a few words were then taken out, for the gate, and nothing was put in: the first order of Fresnel lenses (lf-inventions) and the helictite bushes (lf-earth).
- One fact of the small trial, on Bodie Island's light, was left out because its flash may change, and one, on Boston Light, because it was false: the page said that a keeper was still there, and the encyclopedia said that the last had left in 2023.

## What it taught

- **The article check earns its place.** It found faults that the page could not show, such as the number of people at Great Zimbabwe, the day on which Giotto was awakened, and the keeper of Boston Light. It is only as good as the article chosen: the fault on Greenland was missed because the article beside it was on glaciers in general.
- **A page's present is not today's.** Many of the mends took out "still", "now", and "has not been explained", or gave the year.
- **Read the site's terms, and look for AI readers by name.** A textbook's page forbade its use in AI, and a museum turns AI readers away by name in robots.txt though it lets others in. Three pages were given up for that, with 15 facts already written from them. `scripts/facts/dossier.py` now looks for both. UNESCO's robots.txt allows reading for reference and forbids training, and its pages were kept.

## What the second reader mended, for truth

- lf-history-0066: 'Settlers from outside brought in livestock and crowded the islanders': page does not say who did it.
- lf-history-0070: 'underground workings show how people of that distant time dug for metal': page only calls them an outstanding example of mining.
- lf-history-0071: 'Grazing animals once stripped the plants': page says they reduced ground cover.
- lf-history-0072: 'more than 10,000 people lived there': article says a later survey found it likely never exceeded 10,000.
- lf-history-0073: 'land could no longer feed so crowded a town': article gives a different cause (a new trade route).
- lf-history-0074: 'Arab coins struck at Kilwa': page says coins 'from Kilwa', not minted there.
- lf-inventions-0055: 'The work began in the Middle Ages and still goes on': a present state with no year.
- lf-inventions-0056: 'have not been retired. All 19 of them remain in working order': told as true today, no year.
- lf-inventions-0058: 'have served since the Middle Ages' is not on the page; 'still intact today' has no year.
- lf-history-0077: 'uncovered lighter rock beneath': article says it exposed light subsoil and clay, not rock.
- lf-history-0078: 'water runs across the old river terrace only during El Niño events': page says 'currently'; told as lasting.
- lf-history-0080: 'lines that cross the plains in every direction': page says 'certain parts of the pampas'.
- lf-history-0081: 'believed to have served rituals connected with astronomy': article shows this is one disputed theory among several; also a second subject.
- lf-space-0072: 'Scientists have not managed to explain why... at least not yet': told as true today, no year.
- lf-space-0073: 'Russian Venera probes': article says the Venera programme was Soviet.
- lf-space-0076: 'Venus is far beyond its nearest approach': page says only 'farther apart'.
- lf-space-0078: 'about 100,000 times as far': article gives 100,000 only as one estimate of the outer edge.
- lf-space-0086: 'official in the mid-1800s': article says the names were not widely adopted until the mid-20th century.
- lf-space-0089: 'a dust particle weighing one gram': article says the mass was not measured, estimated 0.1 to 1 gram.
- lf-space-0090: 'In February 1990 they sent a wake-up signal': article says Giotto was commanded to wake up on 2 July 1990.
- lf-earth-0059: 'shook the northwest coast of the United States': page says only a Cascadia earthquake in the continental U.S.
- lf-earth-0061: 'crept along at about 0.59 inches a year': 195 miles in 23 million years does not give that, and the page gives 2 inches elsewhere.
- lf-earth-0066: 'an average of about 380 feet a day': page's own 7.5 miles in 3 months gives a different rate.
- lf-body-0023: 'Out of 277 cloned embryos': article says 277 eggs were used, giving 29 viable embryos.
- lf-body-0025: 'is harder than copying mice or rabbits': a state of science told as lasting, with no year.
- lf-history-0082: 'after a visit in AD 122': article says the wall was probably planned before the visit; page says it may have started earlier.
- lf-history-0085: 'help from other army units... a different kind of soldier guarded it': page says those helpers were the auxiliaries too.
- lf-physics-0004: 'satellites still help... satellites carry an instrument': aging satellites told as current, with no year (page is dated 2010).
- lf-animals-0117: 'from the venom and bacteria... Scientists are looking': article says the venom's effect is unproven; search told as current.
- lf-arts-0057: 'The second, in the 5th and 6th centuries AD': article dates the caves only to about 480 CE.
- lf-arts-0058: 'worked there in the 5th and 6th centuries AD': article dates the caves only to about 480 CE.
- lf-arts-0065: 'portico, or columned entrance': 'columned' is not on the page; article calls it a gate.
- lf-history-0091: 'with New Hampshire in the north first': page says Hancock signed first; this order was for the other delegates.
