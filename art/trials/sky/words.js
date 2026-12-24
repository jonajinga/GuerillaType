/* The words of the trial page. */
export const SECTIONS = [
  { id: "guard", name: "Skyline Guard", rule: "Type a falling word before it reaches a tower.",
    choices: [{ key: "place", name: "Hour", list: [["dusk", "Dusk"], ["snow", "Snow"], ["rain", "Rain"], ["dawn", "Dawn"]] }],
    weak: ["The sky is an empty page. On a wide screen nearly all of the stage is bare.", "Nothing falls. A word slides down in a box, with no weight, no light, and no trail.", "The towers are small, much alike, and of no consequence. One that is lost becomes a dashed line.", "The launcher answers only the last key of a word. The keys before it do nothing on the stage."],
    look: ["Six towers, each its own building, and a river town that goes on living behind them.", "The length of a word decides what falls: an ember, ice, copper fire, or a stone. Each breaks in its own way and with its own sound.", "Each right key lights a ring on the launcher and cracks what it is aimed at. A wrong key is a cough of smoke.", "Combos of 5, 10, and 20 light the windows and raise beams from the towers.", "A word stopped close to a roof brings a cheer. A tower that falls takes the city’s lights with it for a moment.", "At the end, a lantern rises for every word you shot down."] },
  { id: "stars", name: "Star Shooter", rule: "Type a word before it reaches your ship.",
    choices: [{ key: "ship", name: "Ship", list: [["dart", "Dart"], ["beetle", "Beetle"], ["skiff", "Skiff"]] }],
    weak: ["There is no place. Gray dots on the page’s own ground could be anywhere.", "The ship is a small arrowhead with nobody in it, and it turns without weight.", "Every asteroid is the same thin outline, so the long ones that split look like the rest.", "A shot is a short line and a hit is ten gray squares. Neither is felt."],
    look: ["One sun lights the planet, the rings, the stones, and the hull as they turn.", "Your gorilla flies the ship and looks where it shoots. The three ships turn differently.", "Stone, ice, crystal, and iron each break in their own way. An iron one is two grown together, with a glowing seam where it will part.", "Each shot throws the ship back a little, and at combos of 10 and 20 it fires two and three at once.", "In Classic, the ring round the ship is your three lives.", "At the end, every stone you broke becomes a bright grain in the rings."] },
];
export const FOOT = `<h2 style="font-size:clamp(26px,4vw,38px);margin-bottom:14px">What was measured</h2>
<table><thead><tr><th>Check</th><th>Skyline Guard</th><th>Star Shooter</th></tr></thead><tbody>
<tr><th>From a key to the picture, middle of all keys (limit 40 ms)</th><td>27 to 30 ms</td><td>20 ms</td></tr>
<tr><th>The slowest twentieth (limit 100 ms)</th><td>33 to 35 ms</td><td>23 ms</td></tr>
<tr><th>Frames a second on that slowed phone</th><td>37 to 42</td><td>60</td></tr>
<tr><th>Most flashes in any second (limit 2)</th><td>2</td><td>2</td></tr>
<tr><th>Contrast of the words on their plates (limit 4.5)</th><td colspan="2">6.4 or more, in both themes</td></tr>
</tbody></table>
<p style="margin-top:14px">Speed was taken on a phone’s page 390 pixels wide, with the processor slowed four times and no graphics chip, in a crowded part of a round at 110 wpm. On a phone that slow, Skyline Guard gives up some finery by itself: half the rain or snow, and the light a burst throws on the town. Today’s games answer in 17 ms there. Flashes were counted through rounds typed at 200 wpm, in every hour and every ship, at two sizes. No real phone was tried, and nobody has listened to the sounds yet; only their level was measured.</p>
<h3>Not in this trial</h3><p>Your own gorilla’s clothes, a screen reader’s check, and the other places of Star Shooter. The gorilla here wears a red bandana. If your device asks for less motion, nothing flies and words move in steps.</p>
<h3>Questions</h3><ol><li>Should a round open at an hour drawn by chance, or one the player picks? I would draw it, and let the start screen change it.</li><li>Should the ship be a choice on the start screen? I would offer all three from the start, for nothing.</li><li>The game says “cities” today, but they are towers now. May the words change to “towers”?</li></ol>`;
