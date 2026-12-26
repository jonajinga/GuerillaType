<h2 id="history-in-stats">History</h2>

History is a table of every run Stats keeps, with a filter, saved filters, a chart of your speeds, and an export to a file. It is where to look for one run, or for a pattern across many.

### Where to find History

Open [Stats](/stats/#history) and choose **Runs and bests**, under Records. **History** is the section after Personal bests. It holds the last {{ site.sessionsCap | num }} runs, 50 to a page, with **Previous** and **Next** under the table. A run that failed is never saved, so it is not here.

### What the columns hold

Each row is a run. Press a column's name to sort by it.

| Column | What it holds |
| --- | --- |
| **When**, **Mode**, **List**, **Length** | The day and time, the mode, the word list, and the length you chose. An endurance run is a link to its own page. |
| Your speed unit, **raw** | Your speed and your raw speed. A flagged run has a warning mark. |
| **accuracy**, **cons** | Accuracy and consistency. Consistency shows a dash for a run of fewer than two finished words. |
| **chars**, **c / i / e / m** | The characters you typed, then the correct, incorrect, extra, and missed characters as the text stood at the end. A run from before these were kept says "not kept". |
| **best** | A mark on the fastest test of each setup among the runs kept here. |
| **Setup** | The extras and rules, such as "punctuation · assisted", or "standard". A run from before they were kept says "not kept". |
| **Time** | The length of a timed test, and the time any other run took. |
| **Tags**, **Share** | The tags on the run, a button that shares it, and **Note** when you wrote one, which opens the run. The note is never part of what is shared. |

### Filters and saved filters

Choose a **Mode**, **List**, **Length**, **Tag**, a **From** and **To** date, **Personal bests only**, or **With a note**. **Clear** removes them. Name a filter in **Save as** and press **Save preset**; **Preset** brings it back, and **Delete preset** removes it. You can keep up to 8 presets.

### The chart and the export

A chart under the filters draws the spread of your speeds for the rows that match, in bars of a width the page picks. Flagged runs are left out of it, and a note says how many. **Export CSV** saves the rows that match, every page of them, as a file you can open in a spreadsheet.

### Why a best here can differ from Personal bests

The **best** mark goes to the fastest kept run of a setup. A best you set more than {{ site.sessionsCap | num }} runs ago is still in [Personal bests in Stats](/guide/personal-bests-in-stats/), and not in this table.
