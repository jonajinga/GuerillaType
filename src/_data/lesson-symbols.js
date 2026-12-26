/* Stage 18 of the course, Symbols in everyday writing (release 247).
   The code lessons drilled the symbol keys inside code; these drill the
   same keys the way ordinary writing uses them: prices and sums, dates
   and times, scores and ratios, the ampersand in names, parentheses and
   brackets in notes and citations, the slash, and #, @ and * in plain
   use. Each lesson brings one or two symbols to the front and keeps the
   ones before it in play. No email address, ever (CLAUDE.md), and no
   real business: the names are made up.

   Ids 501 to 540 are this stage's (engine/course.js); src/_data/
   lessons.js adds them to the course. */

const L = (id, title, focus, text) => ({ id, title: `Symbols: ${title}`, source: "literal", difficulty: 3, tags: ["symbols", "everyday"], focus, text });

export default [
  L(501, "prices", "$", "The bread is $3.49 and the milk is $2.19. A coffee costs $4.50 here and $3.75 across the street. I paid $12 for the tickets and $8 for the bus."),
  L(502, "totals and change", "$ .", "The bill came to $47.80. We left $9.20 as a tip, so the total was $57.00. She paid with $60 and got $3 back. Lunch for four cost $64.12 in all."),
  L(503, "percent", "%", "Prices rose 3% this year. The jacket is 40% off, and members save another 10%. About 65% of the town voted. The battery is at 18%, so plug it in."),
  L(504, "plus and equals", "+ =", "2 + 2 = 4, and 7 + 5 = 12. Add the tip: $20 + $4 = $24. A dozen eggs plus six more: 12 + 6 = 18. Children 12 and up pay the adult fare, 12+."),
  L(505, "minus and times", "- *", "10 - 4 = 6, and 9 - 9 = 0. Three boxes of 8 is 3 * 8 = 24. The rent minus the deposit: $900 - $150 = $750. Twelve rows of 5 seats: 12 * 5 = 60."),
  L(506, "division and fractions", "/", "Split the bill four ways: $48 / 4 = $12 each. Add 1/2 cup of sugar and 3/4 cup of flour. The tank is 1/4 full. Half of 30 is 30 / 2 = 15."),
  L(507, "dates", "/", "The meeting moved from 11/30/2026 to 12/02/2026. Her birthday is 4/17. Rent is due on 1/1, 2/1, and 3/1. The form asks for the date as 05/09/1990."),
  L(508, "times", ":", "The store opens at 9:30 a.m. and closes at 6:00 p.m. My train leaves at 7:42 and arrives at 8:15. The show starts at 8:00 sharp, so be there by 7:45."),
  L(509, "scores", "-", "We won the game 3-2 in overtime. Last week they lost 0-1. The final score was 21-14. After three sets the match stood at 6-4, 3-6, 7-5."),
  L(510, "ratios", ":", "Mix the paint 1:4 with water. The odds were 3:1 against us. Use rice and water at 1:2. The class has a teacher for every 15 students, a ratio of 1:15."),
  L(511, "the ampersand in names", "&", "Smith & Daughters fixed our roof. We bought the table at Hill & Grove. The law office of Park & Lee is on the second floor. The Bell & Drum cafe opens at noon."),
  L(512, "the ampersand in titles", "&", "Tonight we read Pride & Prejudice. The band played Salt & Pepper. The shop sells Bread & Butter pickles. Our club is called Books & Brews."),
  L(513, "parentheses", "( )", "The museum (on Third Street) is free on Sundays. Bring a coat (it gets cold after dark). The cake serves 8 (or 6 if you are hungry)."),
  L(514, "brackets", "[ ]", "She wrote, \"He [my brother] will be late.\" The note read, \"Meet at the [north] gate.\" The letter said \"recieve\" [sic]. Add the page [p. 12] to the list."),
  L(515, "and/or", "/", "Bring a pen and/or a pencil. Each guest may bring a friend and/or a dish. The job is part-time/full-time. Check yes/no on the form. The class is pass/fail."),
  L(516, "the number sign", "#", "We live in apartment #4B. Order #2219 shipped today. She was #1 in her class. Ticket #57 is next. The form asks for your account # at the top."),
  L(517, "tags", "#", "Our town fair is tagged #harvestday. The library posts reading tips under #readmore. Share your photos with #parkcleanup by Friday."),
  L(518, "the at sign", "@", "Apples are on sale, 3 @ $1.00. The ad listed 12 chairs @ $25 each. Thank @sam for the photos. The team replied to @riverclub before noon."),
  L(519, "the asterisk", "*", "Free shipping on orders over $35.* The price includes tax. *Offer ends Sunday. Members save 10%, but not on items marked with a *. Read the * notes first."),
  L(520, "quotation marks", "\"", "\"Close the door,\" she said. He called the plan \"a fresh start.\" The sign read \"Wet Paint.\" \"Ready?\" asked the coach. \"Ready,\" we said."),
  L(521, "the apostrophe", "'", "It's Ana's turn, not Tom's. The kids' coats are in the hall. We'll meet at Sam's at five. Don't forget your mother's keys. The '90s were long ago."),
  L(522, "quotes and apostrophes", "\" '", "\"It's late,\" said Dad. \"Let's go home.\" She said, \"I can't find Jo's bag.\" The note said, \"We'll be back at 4:30.\""),
  L(523, "phone numbers", "( ) -", "Call the front desk at (555) 210-4477. The store's number is 555-0198. After hours, dial (555) 390-1122 and press 2. Text 555-7610 for a reminder."),
  L(524, "addresses", "# , .", "Send it to 418 Elm St., Apt. #2, Springfield. The office moved to 77 Market Ave., Suite #300. Our old address was 12 Oak Rd., Unit #6."),
  L(525, "a shopping list", "$ %", "Eggs, $3.29. Rice, 2 lb, $4.10. Apples, 6 @ $0.60. Soap, 25% off, $2.99. Total so far: $14.98, with 7% tax still to add."),
  L(526, "a recipe", "/ ( )", "Beat 2 eggs with 1/2 cup of milk. Stir in 1 1/4 cups of flour (sifted) and 1/4 tsp of salt. Bake at 350 degrees for 25-30 minutes."),
  L(527, "sports results", "- :", "City beat Valley 4-1 on Saturday. The relay team ran it in 3:41. Our side leads the series 2-1. The marathon winner finished in 2:09:33."),
  L(528, "a timetable", ":", "The bus leaves Main St. at 6:15, 6:45 and 7:15. On weekends the first bus is at 8:00. The last train home leaves the station at 11:52 p.m."),
  L(529, "the weather", "% -", "Today: high of 41, low of 28, 30% chance of snow. Tonight it falls to -5 with the wind. Humidity is 85%. By Friday it should be back near 50."),
  L(530, "a bank statement", "$ -", "Paycheck: +$1,240.00. Rent: -$850.00. Groceries: -$96.42. Refund: +$15.00. Balance on 11/30: $1,402.58. Fee: -$2.50."),
  L(531, "ratings", "/ +", "The film got 4/5 stars from our paper. Her essay earned an A+. The hotel rates 8/10 for service. Fans gave the album 9/10, but critics gave it 6/10."),
  L(532, "feet and inches", "' \"", "He is 5' 11\" tall. The doorway is 6' 8\". Cut the board to 2' 4\" and sand the edges. The picture frame is 11\" by 14\"."),
  L(533, "footnotes and asides", "* ( )", "The trail is 6 miles long* (round trip). *Closed in winter. The price (before tax) is $18. The tour takes 2 hours (about 90 minutes on foot)."),
  L(534, "numbered lists", ")", "To mail the form: 1) sign it, 2) date it, 3) seal the envelope, and 4) add a stamp. To start the car: 1) press the brake, 2) push the button."),
  L(535, "citations", "( ) [ ]", "Sleep helps memory (Walker, 2017). One study found the same [p. 44]. The report (2019, p. 7) agrees. The original said \"most\" [emphasis added]."),
  L(536, "a receipt", "$ % # @", "Receipt #4471, 11/30/2026, 3:12 p.m. 2 @ $4.25: $8.50. Muffin: $2.75. Subtotal: $11.25. Tax (8%): $0.90. Total: $12.15. Thank you!"),
  L(537, "a calendar note", ": / &", "Mon 12/7, 9:00: dentist (bring card). Tue 12/8: Jo & Kim for dinner, 6:30. Fri 12/11: pay rent, $850. Sat: soccer, 10:15, field #3."),
  L(538, "a notice", "\" * ( )", "Notice: the pool is closed 12/24-12/26.* Lessons (ages 5-12) start again on 1/4. \"Swim & Sun\" days return in June. *Gym stays open, 6:00-9:00."),
  L(539, "a travel plan", ": - / $", "Day 1: fly out at 7:20, land 10:05. Day 2-3: city tour, $45/person. Day 4: train to the coast (2 hrs). Budget: $1,200, or $300 a day for 4 days."),
  L(540, "review", "$ % & # @ * / ( ) \" '", "Sam & Lee's shop (#12 on Bay St.) sells mugs @ $6, 25% off until 12/31.* \"Best in town,\" says our paper: 9/10. *Not on sale items. Open 9:00-5:30."),
];
