# The 911 dispatcher mode and the standards it follows (release 265)

The owner, November 29, 2026: "use current 911 standards as much as possible especially as accuracy and speed are concerned." The owner supplied the two current published national standards on December 1, 2026, and every figure and rule of order in the mode was taken from them that day. They are named here, as on the site, by what they are, never by who publishes them or their document numbers (the repository names no organization):

- **CP**: the national 911 call-processing standard (2026).
- **QA**: the national quality-assurance standard for emergency communications (2025).

Neither document is in the repository; their words are not copied into it. What follows is each fact in my own words, with the section it came from. The code is `src/assets/js/dispatcher/calls.js` (TARGET, POINTS, FIELDS, linesOf, scoreCall).

## What the mode takes from them

| What | The figure or rule | Where |
| --- | --- | --- |
| Time to ready a call | A call with a threat to life, a serious injury or a serious risk to property (a building on fire, violence going on, dangerous materials, a crime in progress) should be processed and ready to send help within 60 seconds; every other emergency call within 90. The interval starts when two-way talk with the caller begins. | CP 5.1 |
| Which calls are high | Each scenario's `high` flag is my judgment against that section's three tests and its examples: a threat to life (breathing or chest trouble, a child in a hot car, a person in water or on ice, a missing child or a confused person wandering, a horse loose on a road), a serious injury (a fall from a height, a cyclist hit), or a serious risk to property (a fire near a building, a gas smell, a live wire, a chemical spill, a break-in going on). The rest take 90. | CP 5.1 |
| Ready to send | A call is ready when the essential facts, such as the location, what kind of incident, how urgent and who is calling, are checked and enough to send help. So the mode says "Help can't be sent" when the address or callback number is wrong. | CP 5.1 |
| Location first | The call taker asks for and checks the caller's location before anything else. | CP 4.1.2 |
| The least a call must record | The location must be recorded; the callback number, what the emergency is and who is calling should be. This is the order of the fields after the address. | CP 5.2 |
| Order of what is passed on | Location, callback number, what the call is about, then safety facts (the same order when a call is handed to another center). The mode's Hazards field holds the safety fact, after what happened and how many need care. | CP 5.3 |
| Checking the location | A location counts as checked only when the caller has repeated or confirmed it. Each call has the caller confirm the address once ("Yes, that's right, ..."). | CP 5.2.1 |
| Checking the callback number | The call taker asks for the number and compares it with the number the call equipment shows; if the caller gives a different one, they are asked to say it again, and the number is written down. The mode shows **Number on screen**; about one call in four comes from a borrowed phone, and the caller then says their own number twice. | CP 5.2.1 |
| A text call's minimum | Address or exact location, the caller's name and callback number, the kind of emergency, when it happened, hazards, and who is involved. The source of the Hazards field. | CP 4.1.3 |
| Scoring an item | A score sheet gives each question a point value, larger for the more important ones; a question handled right gets its points, one handled wrong or forgotten gets none, and one that does not apply is taken out of the total. Each part's score is its points as a share of the points possible. The mode scores every item right or wrong in this way, and the card shows the share. | QA Addendum 1, "Scoring" (c) |
| The points | The sample score sheets for police, fire and medical calls agree on these: the address of the incident, checked, 200; the caller's telephone number, checked, 30; other questions about the incident, 20; the caller's name, first and last with its spelling checked, 10; complete information in the record, 50; accurate information in the record, 50. The medical sheet gives the number of injured people 15. Together 375. | QA Addendum 2, the call-taking templates |
| What "address" covers | The address item covers the city, the unit number, access codes, cross streets and landmarks where they apply. So a wrong or missing cross street costs the address half its points (help can still be sent, since the street address is what sends it), and an access code (a gate code) is one of the urgent details. | QA Addendum 2, interview question 1 |
| The caller's name | First and last, with the spelling checked; hence the spelled family name. | QA Addendum 2, the name question |
| Typing while listening | The sheets mark a call taker down for going silent while typing; the mode's clock runs from the start of the call, so listening and typing at once is what keeps it short. | QA Addendum 2, telephone skills question 9 |

## What the plan wanted that the standards do not give, and what I did

- **A wrong character fails the call; a narrative typo costs points** (plans/modes.md). QA has no "critical failure": every item is points, right or wrong, and the pass mark is each agency's to set (QA 2.1.8, 4.1.3, Addendum 1). CP, though, makes the checked location the one fact a call must have and requires the callback number to be checked and written down (5.1, 5.2, 5.2.1). So the mode keeps two separate results: whether help can be sent (from CP: the address and callback number must match; a one-letter slip in a long street name earns half the address and no more), and the score (from QA: the share of points). A narrative slip loses the "accurate information" item's 50 points as a whole, as QA's yes-or-no item would, rather than a few points per letter.
- **A pass mark.** Neither standard has one for a single call, so the mode shows the share and no pass or fail beyond "help can be sent".
- **The answer-time targets.** CP 4.1 says 90 percent of calls should be answered within 15 seconds and 95 percent within 20, measured over a month. Those are a center's monthly figures, not a target for one call, and the mode has no ringing queue, so they are left out.
- **A typing-speed target.** Neither standard gives one. The card shows the person's own speed and nothing to measure it against.
- **Time to dispatch.** CP 5.1 counts from the start of two-way talk to ready-to-send; the mode's clock does the same, from the start of the call to Send. A dispatcher's own radio time after that (QA's dispatch sheets, such as passing on an alarm within a minute) is not part of taking a call and is left out.
- **The 60 and 90 seconds are recommendations**, and CP 8.4 says the group that wrote them found no scientific basis for the figures and asks for study. The card says "asked for", not "required".
- **Medical questions and instructions.** The sample medical sheet scores questions about the patient and instructions to the caller; the protocols that hold them are privately owned and not ours to copy, and the mode takes the call only. Those items are left out, so no call scores them.
- **Other items on the sheets** (greeting, tone, courtesy, transfers, checking past incidents at the address) are about speaking or the center's own systems, not typing, and are left out.

## From elsewhere, not from the two standards

- **The address's standard form and abbreviations**: the Postal Service's list of standard street suffixes, directions and unit designators (Avenue to Ave, Northeast to NE, Apartment to Apt, Suite to Ste, and the rest in `STREET_TYPES`, `DIRECTIONS` and `UNITS`). The Postal Service writes them in capitals; the mode lets case go, and periods, commas and extra spaces, and takes a type, direction or unit word either written out or abbreviated. Since release 279 a street's name of five letters or more may have one letter wrong (help can still be sent, half the address's points); the house number and every other word must match.
- **The spelling alphabets**: the international one (written Alfa and Juliett, said Alpha and Juliet), and the older police one, of which versions differ in a word or two; the mode's is Adam, Boy, Charles, David, Edward, Frank, George, Henry, Ida, John, King, Lincoln, Mary, Nora, Ocean, Paul, Queen, Robert, Sam, Tom, Union, Victor, William, X-ray, Young, Zebra.
- **Fictional telephone numbers**: 555-0100 to 555-0199, the range kept for fiction.
- **Plain language, no codes**: as the plan asks; neither standard here sets it, though QA's telephone skills ask for no jargon.
- **Faster**: a quarter faster than the person's own speech speed, a choice of mine, not a figure from any standard.

- **Fair scoring (release 279, owner, December 5, 2026)**: so people do not fail on little things. Spelling a street type or direction out is the same as abbreviating it. The caller's family name is spelled aloud and must match; the first name is only spoken, so one letter off or two letters swapped counts, and a wrong first name with the family name right earns half of the name's points. The urgent detail counts when its key words are in Hazards or in What happened, and a call can be complete with Hazards empty.
