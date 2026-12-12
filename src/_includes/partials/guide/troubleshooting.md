## Troubleshooting

### The practice text is blurry

Click the text or press any key. The text does not have the keyboard, so its words are blurred until it does, and you can't learn them by heart before you start. To keep them sharp, turn off **Blur the text until it has focus** in Settings, under While you type, then Around the text.

### Why is paste blocked?

Pasting would let you "type" thousands of words instantly and skew your stats, and the keys you actually press are what builds the adaptive model. So the typing test refuses a paste. To type a text of your own, paste it on the [Add a text](/texts/add/) page instead.

### My run was flagged as "suspect"

Runs over {{ site.flagWpm }} wpm are flagged. They stay in your history, marked, and count toward no best, total, streak, or achievement. If you are genuinely that fast, [tell me](/contact/).

### The heatmap shows the wrong keys

Set Settings → Keyboard → Keyboard layout to the layout your operating system uses: if your system is set to Dvorak, set the layout to Dvorak too. With emulation off, what you type is whatever your system produces, and the layout setting only decides where the heatmap and the on-screen keyboard draw each key.

Or leave your system on QWERTY and switch on **Emulate this layout**: then the site types Dvorak, or any other layout in the list, from your physical keys, and the heatmap matches by construction.

### My data disappeared

Browser data clears can delete localStorage. Always Export JSON if you want a backup. Switching browsers also means a fresh start (bring your JSON across).

### The site won't load

Try a hard refresh (Ctrl+Shift+R). If that doesn't help, open dev tools, check for errors, and [file a bug](/contact/) with the error text and your browser version.
